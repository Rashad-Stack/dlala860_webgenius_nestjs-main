import { PrismaClient, RoomType } from '@prisma/client';

const prisma = new PrismaClient();

async function seedAchievements() {
  const achievements = [
    {
      title: 'First Steps',
      description: 'Complete your first task',
      tasks: 1,
      icon: '🎯',
      badge: 'starter',
      category: RoomType.OPEN_STUDY,
    },
    {
      title: 'Task Master',
      description: 'Complete 10 tasks',
      tasks: 10,
      icon: '✅',
      badge: 'achiever',
      category: RoomType.OPEN_STUDY,
    },
    {
      title: 'Productivity Pro',
      description: 'Complete 50 tasks',
      tasks: 50,
      icon: '🚀',
      badge: 'pro',
      category: RoomType.OPEN_STUDY,
    },

    // Goal-based achievements
    {
      title: 'Goal Getter',
      description: 'Complete your first goal',
      goals: 1,
      icon: '🏆',
      badge: 'goal-starter',
      category: RoomType.OPEN_STUDY,
    },
    {
      title: 'Goal Crusher',
      description: 'Complete 5 goals',
      goals: 5,
      icon: '💪',
      badge: 'goal-crusher',
      category: RoomType.OPEN_STUDY,
    },

    // Study time achievements
    {
      title: 'Study Rookie',
      description: 'Study for 60 minutes total',
      totalMinutes: 60,
      icon: '📚',
      badge: 'rookie',
      category: RoomType.GROUP_STUDY,
    },
    {
      title: 'Study Master',
      description: 'Study for 10 hours total',
      totalMinutes: 600,
      icon: '🎓',
      badge: 'master',
      category: RoomType.GROUP_STUDY,
    },
    {
      title: 'Study Legend',
      description: 'Study for 100 hours total',
      totalMinutes: 6000,
      icon: '👑',
      badge: 'legend',
      category: RoomType.GROUP_STUDY,
    },

    // Streak achievements
    {
      title: 'Consistent Learner',
      description: 'Maintain a 3-day study streak',
      streakDays: 3,
      icon: '🔥',
      badge: 'consistent',
      category: RoomType.OPEN_STUDY,
    },
    {
      title: 'Dedication Master',
      description: 'Maintain a 7-day study streak',
      streakDays: 7,
      icon: '⚡',
      badge: 'dedicated',
      category: RoomType.OPEN_STUDY,
    },
    {
      title: 'Unstoppable Force',
      description: 'Maintain a 30-day study streak',
      streakDays: 30,
      icon: '🌟',
      badge: 'unstoppable',
      category: RoomType.OPEN_STUDY,
    },

    // Combined achievements
    {
      title: 'Well Rounded',
      description: 'Complete 5 tasks and 2 goals',
      tasks: 5,
      goals: 2,
      icon: '🎯',
      badge: 'well-rounded',
      category: RoomType.OPEN_STUDY,
    },
    {
      title: 'Study Champion',
      description: 'Study 5 hours and complete 10 tasks',
      totalMinutes: 300,
      tasks: 10,
      icon: '🏅',
      badge: 'champion',
      category: RoomType.SOLO_STUDY,
    },
  ];

  for (const achievement of achievements) {
    const existing = await prisma.achievement.findFirst({
      where: { title: achievement.title },
    });

    if (!existing) {
      await prisma.achievement.create({
        data: achievement,
      });
    }
  }

  console.log('✅ Achievements seeded successfully');
}

async function main() {
  try {
    await seedAchievements();
    console.log('🎉 Plans seeded successfully!');
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch(console.error);
