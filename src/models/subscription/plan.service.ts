import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { SubscriptionPlanDto } from './dto/subscription.dto.js';
import { StripeService } from './stripe.service.js';

@Injectable()
export class PlanService {
  constructor(
    private prisma: PrismaService,
    private stripeService: StripeService,
  ) {}

  async createPlan(
    data: Omit<SubscriptionPlanDto, 'createdAt' | 'updatedAt'> & {
      stripePriceIdMonth?: string;
      stripePriceIdYear?: string;
    },
  ) {
    try {
      // Create Stripe product
      const stripeProduct = await this.stripeService.createProduct(
        data.title,
        data.subtitle,
        data.features,
      );

      // Create Stripe prices
      const monthlyPrice = await this.stripeService.createPrice(
        stripeProduct.id,
        data.price,
        'month',
      );

      const yearlyPrice = await this.stripeService.createPrice(
        stripeProduct.id,
        data.price * 12,
        'year',
      );

      // Create plan in database with Stripe IDs
      return this.prisma.subscriptionPlan.create({
        data: {
          ...data,
          stripePriceIdMonth: monthlyPrice.id,
          stripePriceIdYear: yearlyPrice.id,
        },
      });
    } catch (error) {
      console.log(error);
      throw new BadRequestException('Failed to create plan');
    }
  }

  async getAllPlans() {
    return this.prisma.subscriptionPlan.findMany({
      where: { isActive: true },
    });
  }

  async getPlanById(id: string) {
    const plan = await this.prisma.subscriptionPlan.findUnique({
      where: { id },
    });

    if (!plan) {
      throw new NotFoundException('Plan not found');
    }

    return plan;
  }

  async updatePlan(id: string, data: Partial<SubscriptionPlanDto>) {
    const plan = await this.getPlanById(id);

    try {
      // Convert features if it's a string
      if (data.features && typeof data.features === 'string') {
        data.features = (data.features as string)
          .split(',')
          .map((f: string) => f.trim());
      }

      // Get Stripe product ID from existing price
      if (plan.stripePriceIdMonth) {
        const productId = await this.stripeService.getProductFromPrice(
          plan.stripePriceIdMonth,
        );

        // Update Stripe product
        await this.stripeService.updateProduct(
          productId,
          data.title,
          data.subtitle,
          data.features as string[],
        );
      }

      // Update database
      return this.prisma.subscriptionPlan.update({
        where: { id },
        data,
      });
    } catch (error) {
      console.log(error);
      throw new BadRequestException('Failed to update plan');
    }
  }

  async updateStripeProduct(
    id: string,
    data: { title?: string; subtitle?: string; features?: string[] },
  ) {
    const plan = await this.getPlanById(id);

    if (!plan.stripePriceIdMonth) return;

    const productId = await this.stripeService.getProductFromPrice(
      plan.stripePriceIdMonth,
    );

    await this.stripeService.updateProduct(
      productId,
      data.title,
      data.subtitle,
      data.features,
    );
  }

  async updatePlanPrices(id: string, newPrice: number) {
    const plan = await this.getPlanById(id);

    if (!plan.stripePriceIdMonth) return;

    const productId = await this.stripeService.getProductFromPrice(
      plan.stripePriceIdMonth,
    );

    // Archive old prices
    if (plan.stripePriceIdMonth) {
      await this.stripeService.archivePrice(plan.stripePriceIdMonth);
    }
    if (plan.stripePriceIdYear) {
      await this.stripeService.archivePrice(plan.stripePriceIdYear);
    }

    // Create new prices
    const monthlyPrice = await this.stripeService.createPrice(
      productId,
      newPrice,
      'month',
    );
    const yearlyPrice = await this.stripeService.createPrice(
      productId,
      newPrice * 12,
      'year',
    );

    // Update database with new price IDs
    await this.prisma.subscriptionPlan.update({
      where: { id },
      data: {
        stripePriceIdMonth: monthlyPrice.id,
        stripePriceIdYear: yearlyPrice.id,
      },
    });
  }

  async deactivatePlan(id: string) {
    await this.getPlanById(id);

    return this.prisma.subscriptionPlan.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async deletePlanFromStripe(id: string) {
    const plan = await this.getPlanById(id);

    if (plan.stripePriceIdMonth) {
      const productId = await this.stripeService.getProductFromPrice(
        plan.stripePriceIdMonth,
      );

      // Archive prices
      await this.stripeService.deletePrice(plan.stripePriceIdMonth);
      if (plan.stripePriceIdYear) {
        await this.stripeService.deletePrice(plan.stripePriceIdYear);
      }

      // Archive product (can't delete if it has prices)
      await this.stripeService.archiveProduct(productId);
    }
  }
}
