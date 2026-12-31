import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  BillingCycle,
  SubscriptionStatus,
  PaymentStatus,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { StripeService } from './stripe.service.js';
import type Stripe from 'stripe';

interface StripeSubscription extends Stripe.Subscription {
  current_period_end: number;
}

interface StripeInvoice extends Stripe.Invoice {
  subscription: string;
  payment_intent: string;
}

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
  ) {}

  async createCheckoutSession(
    userId: string,
    planId: string,
    billingCycle: BillingCycle,
  ) {
    const [user, plan] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.subscriptionPlan.findUnique({ where: { id: planId } }),
    ]);

    if (!user || !plan) throw new NotFoundException('User or plan not found');

    const yearlyPriceId = plan.stripePriceIdYear as string;
    const monthlyPriceId = plan.stripePriceIdMonth as string;

    const priceId =
      billingCycle === BillingCycle.YEAR ? yearlyPriceId : monthlyPriceId;

    if (!priceId) throw new BadRequestException('Price not configured');

    let customerId = user.stripeCustomerId;
    if (!customerId) {
      const customer = await this.stripeService.createCustomer(
        user.email,
        user.name,
      );
      customerId = customer.id;
      await this.prisma.user.update({
        where: { id: userId },
        data: { stripeCustomerId: customerId },
      });
    }

    const session = await this.stripeService.createCheckoutSession(
      customerId,
      priceId,
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/subscription/cancel`,
    );

    return { sessionId: session.id, url: session.url };
  }

  async cancelSubscription(subscriptionId: string) {
    const subscription = await this.prisma.userSubscription.findUnique({
      where: { id: subscriptionId },
    });

    if (!subscription?.stripeSubscriptionId) {
      throw new NotFoundException('Active subscription not found');
    }

    await this.stripeService.updateSubscription(
      subscription.stripeSubscriptionId,
      {
        cancel_at_period_end: true,
      },
    );

    await this.prisma.userSubscription.update({
      where: { id: subscriptionId },
      data: { canceledAt: new Date() },
    });

    return { success: true };
  }

  async getUserSubscriptions(userId: string) {
    return this.prisma.userSubscription.findMany({
      where: { userId },
      include: {
        plan: true,
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createPortalSession(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user?.stripeCustomerId) {
      throw new BadRequestException('No subscription found');
    }

    const session = await this.stripeService.createPortalSession(
      user.stripeCustomerId,
      `${process.env.FRONTEND_URL || 'http://localhost:3000'}/account`,
    );

    return { url: session.url };
  }

  async handleWebhook(event: Stripe.Event) {
    try {
      switch (event.type) {
        case 'checkout.session.completed':
          await this.handleCheckoutCompleted(event.data.object);
          break;
        case 'customer.subscription.updated':
          await this.handleSubscriptionUpdated(
            event.data.object as StripeSubscription,
          );
          break;
        case 'customer.subscription.deleted':
          await this.handleSubscriptionDeleted(
            event.data.object as StripeSubscription,
          );
          break;
        case 'invoice.payment_succeeded':
          await this.handlePaymentSuccess(event.data.object as StripeInvoice);
          break;
        case 'invoice.payment_failed':
          await this.handlePaymentFailed(event.data.object as StripeInvoice);
          break;
        default:
          this.logger.warn(`Unhandled webhook event type: ${event.type}`);
      }
    } catch (error) {
      this.logger.error(
        `Webhook processing failed for event ${event.type}:`,
        error,
      );
      throw error;
    }
  }

  private async handleCheckoutCompleted(session: Stripe.Checkout.Session) {
    if (!session.customer || !session.subscription) return;

    const user = await this.prisma.user.findFirst({
      where: { stripeCustomerId: session.customer as string },
    });

    if (!user) return;

    const subscription = (await this.stripeService.retrieveSubscription(
      session.subscription as string,
    )) as StripeSubscription;

    const priceId = subscription.items.data[0].price.id;

    // Find plan by price ID
    const plan = await this.prisma.subscriptionPlan.findFirst({
      where: {
        OR: [{ stripePriceIdMonth: priceId }, { stripePriceIdYear: priceId }],
      },
    });

    if (!plan) {
      this.logger.error(`Plan not found for price ID: ${priceId}`);
      return;
    }

    await this.prisma.userSubscription.create({
      data: {
        userId: user.id,
        planId: plan.id,
        stripeSubscriptionId: subscription.id,
        stripePriceId: priceId,
        status: SubscriptionStatus.ACTIVE,
        billingCycle:
          priceId === plan.stripePriceIdYear
            ? BillingCycle.YEAR
            : BillingCycle.MONTH,
        renewsAt: new Date(subscription.current_period_end * 1000),
      },
    });
  }

  private async handleSubscriptionUpdated(subscription: StripeSubscription) {
    const statusMap: Record<string, SubscriptionStatus> = {
      active: SubscriptionStatus.ACTIVE,
      past_due: SubscriptionStatus.PAST_DUE,
      canceled: SubscriptionStatus.CANCELED,
      trialing: SubscriptionStatus.TRIALING,
    };

    await this.prisma.userSubscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: {
        status: statusMap[subscription.status] || SubscriptionStatus.INACTIVE,
        renewsAt: new Date(subscription.current_period_end * 1000),
      },
    });
  }

  private async handleSubscriptionDeleted(subscription: StripeSubscription) {
    await this.prisma.userSubscription.updateMany({
      where: { stripeSubscriptionId: subscription.id },
      data: { status: SubscriptionStatus.CANCELED, canceledAt: new Date() },
    });
  }

  private async handlePaymentSuccess(invoice: StripeInvoice) {
    const invoiceData = invoice;
    if (!invoiceData.subscription) return;

    const subscription = await this.prisma.userSubscription.findFirst({
      where: { stripeSubscriptionId: invoiceData.subscription },
    });

    if (!subscription) return;

    await this.prisma.paymentTransaction.create({
      data: {
        userSubscriptionId: subscription.id,
        amount: invoiceData.amount_paid / 100,
        currency: invoiceData.currency.toUpperCase(),
        status: PaymentStatus.SUCCESS,
        externalId: invoiceData.payment_intent || invoiceData.id,
        processedAt: new Date(),
      },
    });
  }

  private async handlePaymentFailed(invoice: StripeInvoice) {
    const invoiceData = invoice;
    if (!invoiceData.subscription) return;

    const subscription = await this.prisma.userSubscription.findFirst({
      where: { stripeSubscriptionId: invoiceData.subscription },
    });

    if (!subscription) return;

    await Promise.all([
      this.prisma.userSubscription.update({
        where: { id: subscription.id },
        data: { status: SubscriptionStatus.PAST_DUE },
      }),
      this.prisma.paymentTransaction.create({
        data: {
          userSubscriptionId: subscription.id,
          amount: invoiceData.amount_due / 100,
          currency: invoiceData.currency.toUpperCase(),
          status: PaymentStatus.FAILED,
          externalId: invoiceData.payment_intent || invoiceData.id,
          failureReason: 'Payment failed',
        },
      }),
    ]);
  }
}
