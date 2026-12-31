import { BillingCycle } from '@prisma/client';

export class CreateSubscriptionDto {
  userId: string;
  planId: string;
  billingCycle: BillingCycle;
}

export class CreatePaymentDto {
  subscriptionId: string;
  amount: number;
}

export class SubscriptionPlanDto {
  code: string;
  title: string;
  subtitle: string;
  price: number;
  period: string;
  badge?: string;
  features: string[];
  buttonText: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
