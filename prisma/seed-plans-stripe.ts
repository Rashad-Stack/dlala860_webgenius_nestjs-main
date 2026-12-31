import { PrismaClient } from '@prisma/client';
import { StripeService } from '../src/models/subscription/stripe.service.js';
import { ConfigService } from '@nestjs/config';

const prisma = new PrismaClient();

// Mock ConfigService for seeding
const configService = {
  get: (key: string): string | undefined => {
    const env: Record<string, string | undefined> = {
      STRIPE_SECRET_KEY: process.env.STRIPE_SECRET_KEY,
      STRIPE_WEBHOOK_SECRET: process.env.STRIPE_WEBHOOK_SECRET,
    };
    return env[key];
  },
} as ConfigService;

const stripeService = new StripeService(configService);

async function seedPlans() {
  const plans = [
    {
      code: 'basic',
      title: 'Basic Plan',
      subtitle: 'Perfect for getting started',
      price: 9.99,
      period: 'month',
      badge: 'Popular',
      features: ['5 Study Sessions', 'Basic Analytics', 'Email Support'],
      buttonText: 'Get Started',
    },
    {
      code: 'pro',
      title: 'Pro Plan',
      subtitle: 'Best for serious learners',
      price: 29.99,
      period: 'month',
      badge: 'Best Value',
      features: [
        'Unlimited Sessions',
        'Advanced Analytics',
        'Priority Support',
        'AI Coach',
      ],
      buttonText: 'Go Pro',
    },
    {
      code: 'enterprise',
      title: 'Enterprise Plan',
      subtitle: 'For teams and organizations',
      price: 99.99,
      period: 'month',
      features: [
        'Everything in Pro',
        'Team Management',
        'Custom Integrations',
        'Dedicated Support',
      ],
      buttonText: 'Contact Sales',
    },
  ];

  for (const planData of plans) {
    try {
      // Create Stripe product
      const stripeProduct = await stripeService.createProduct(
        planData.title,
        planData.subtitle,
      );

      // Create Stripe prices
      const monthlyPrice = await stripeService.createPrice(
        stripeProduct.id,
        planData.price,
        'month',
      );

      const yearlyPrice = await stripeService.createPrice(
        stripeProduct.id,
        planData.price * 10, // 2 months free
        'year',
      );

      // Create plan in database
      await prisma.subscriptionPlan.upsert({
        where: { code: planData.code },
        update: {
          ...planData,
          stripePriceIdMonth: monthlyPrice.id,
          stripePriceIdYear: yearlyPrice.id,
        },
        create: {
          ...planData,
          stripePriceIdMonth: monthlyPrice.id,
          stripePriceIdYear: yearlyPrice.id,
        },
      });

      console.log(`✅ Created plan: ${planData.title}`);
      console.log(`   Monthly Price ID: ${monthlyPrice.id}`);
      console.log(`   Yearly Price ID: ${yearlyPrice.id}`);
    } catch (error) {
      console.error(`❌ Failed to create plan: ${planData.title}`, error);
    }
  }
}

async function main() {
  try {
    await seedPlans();
    console.log('🎉 Plans seeded successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
