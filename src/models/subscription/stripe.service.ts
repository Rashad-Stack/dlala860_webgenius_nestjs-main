import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';

@Injectable()
export class StripeService {
  private stripe: Stripe;

  constructor(private configService: ConfigService) {
    const secretKey = this.configService.get<string>('STRIPE_SECRET_KEY');
    if (!secretKey) {
      throw new Error('STRIPE_SECRET_KEY is required');
    }

    this.stripe = new Stripe(secretKey);
  }

  async createProduct(
    name: string,
    description?: string,
    features: string[] = [],
  ): Promise<Stripe.Product> {
    return this.stripe.products.create({
      name,
      description,
      metadata: {
        features: features ? JSON.stringify(features) : '[]',
      },
    });
  }

  async createCustomer(email: string, name?: string): Promise<Stripe.Customer> {
    return this.stripe.customers.create({ email, name });
  }

  async createPrice(
    productId: string,
    amount: number,
    interval: 'month' | 'year',
  ): Promise<Stripe.Price> {
    return this.stripe.prices.create({
      product: productId,
      unit_amount: amount * 100,
      currency: 'usd',
      recurring: { interval },
    });
  }

  async createSubscription(
    customerId: string,
    priceId: string,
  ): Promise<Stripe.Subscription> {
    return this.stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: 'default_incomplete',
      payment_settings: { save_default_payment_method: 'on_subscription' },
      expand: ['latest_invoice.payment_intent'],
    });
  }

  async createPaymentIntent(
    amount: number,
    currency = 'usd',
    customerId?: string,
  ): Promise<Stripe.PaymentIntent> {
    return this.stripe.paymentIntents.create({
      amount: amount * 100,
      currency,
      customer: customerId,
    });
  }

  async cancelSubscription(subscriptionId: string) {
    return this.stripe.subscriptions.cancel(subscriptionId);
  }

  constructWebhookEvent(payload: Buffer, signature: string) {
    return this.stripe.webhooks.constructEvent(
      payload,
      signature,
      this.configService.get('STRIPE_WEBHOOK_SECRET') as string,
    );
  }

  async retrieveSubscription(
    subscriptionId: string,
  ): Promise<Stripe.Subscription> {
    return this.stripe.subscriptions.retrieve(subscriptionId);
  }

  async updateSubscription(
    subscriptionId: string,
    params: Stripe.SubscriptionUpdateParams,
  ) {
    return this.stripe.subscriptions.update(subscriptionId, params);
  }

  async updateProduct(
    productId: string,
    name?: string,
    description?: string,
    features?: string[],
  ): Promise<Stripe.Product> {
    return this.stripe.products.update(productId, {
      name,
      description,
      metadata: features ? { features: JSON.stringify(features) } : undefined,
    });
  }

  async getProductFromPrice(priceId: string): Promise<string> {
    const price = await this.stripe.prices.retrieve(priceId);
    return typeof price.product === 'string' ? price.product : price.product.id;
  }

  async createCheckoutSession(
    customerId: string,
    priceId: string,
    successUrl: string,
    cancelUrl: string,
  ): Promise<Stripe.Checkout.Session> {
    return this.stripe.checkout.sessions.create({
      customer: customerId,
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      subscription_data: { trial_period_days: 7 },
    });
  }

  async createPortalSession(
    customerId: string,
    returnUrl: string,
  ): Promise<Stripe.BillingPortal.Session> {
    return this.stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: returnUrl,
    });
  }

  async deletePrice(priceId: string): Promise<Stripe.Price> {
    return this.stripe.prices.update(priceId, { active: false });
  }

  async deleteProduct(productId: string): Promise<Stripe.DeletedProduct> {
    return this.stripe.products.del(productId);
  }

  async archivePrice(priceId: string): Promise<Stripe.Price> {
    return this.stripe.prices.update(priceId, { active: false });
  }
  async archiveProduct(productId: string): Promise<Stripe.Product> {
    return this.stripe.products.update(productId, { active: false });
  }
}
