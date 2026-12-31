import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedPlans() {
  const plans = [
    {
      code: 'FREE',
      title: 'Free',
      subtitle: 'Forever',
      price: 0,
      period: 'month',
      badge: null, // no badge for free
      features: [
        'Study 2 hour per week',
        'Access to public rooms',
        'Pomodoro timers and soft breaks',
        'Streaks and basic leaderboard',
      ],
      buttonText: 'Start Free',
    },
    {
      code: 'UNLIMITED_SPRINT',
      title: 'Unlimited Sprint',
      subtitle: 'Most Popular',
      price: 5,
      period: 'month',
      badge: '(Billed Annually)',
      features: [
        'Unlimited rooms and sprints',
        'Priority placement in group sessions',
        'Priority room access & advanced streaks',
        'Progress stats and weekly report',
      ],
      buttonText: 'Get Student Unlimited',
    },
    {
      code: 'CREATOR_PRO',
      title: 'Creator Pro',
      subtitle: 'Start earning',
      price: 12,
      period: 'month',
      badge: '(Billed Annually)',
      features: [
        'Host rooms – free or paid entry',
        '80/20 revenue share (you keep 80%)',
        'Creator analytics and payouts',
        'VIP support',
      ],
      buttonText: 'Become a creator',
      second_badge: 'Coming Soon',
    },
  ];

  for (const plan of plans) {
    await prisma.subscriptionPlan.upsert({
      where: { code: plan.code },
      update: plan,
      create: plan,
    });
  }

  console.log('Subscription plans seeded successfully');
}

seedPlans()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => {
    void prisma.$disconnect();
  });
