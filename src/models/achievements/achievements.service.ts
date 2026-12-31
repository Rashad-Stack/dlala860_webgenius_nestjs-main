import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { NotificationService } from '../../models/notification/notification.service.js';

@Injectable()
export class AchievementsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notificationsService: NotificationService,
  ) {}

  async findAll() {
    const result = await this.prisma.achievement.findMany({
      include: {
        _count: {
          select: {
            userAchievements: true,
          },
        },
      },
    });
    return result;
  }

  async findMy(userId: string) {
    const result = await this.prisma.userAchievement.findMany({
      where: {
        userId,
      },
      include: {
        achievement: true,
      },
      orderBy: {
        unlockedAt: 'desc',
      },
    });
    return result;
  }

  // Check and award achievements based on user progress
  async checkAndAwardAchievements(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        achievements: {
          select: { achievementId: true },
        },
      },
    });

    if (!user) return;

    // Get all achievements
    const achievements = await this.prisma.achievement.findMany();

    // Get user's current progress
    const userProgress = await this.getUserProgress(userId);

    // Check each achievement
    for (const achievement of achievements) {
      // Skip if user already has this achievement
      const hasAchievement = user.achievements.some(
        (ua) => ua.achievementId === achievement.id,
      );
      if (hasAchievement) continue;

      // Check if user meets the achievement criteria
      const isMet = this.checkAchievementCriteria(achievement, userProgress);

      if (isMet) {
        // Award achievement
        await this.awardAchievementToUser(userId, achievement.id);
      }
    }
  }

  // Get user's progress data for achievement checking
  private async getUserProgress(userId: string) {
    const completedTasks = await this.prisma.taskCompletion.count({
      where: { userId },
    });

    const completedGoals = await this.prisma.goalProgress.count({
      where: { userId, status: 'COMPLETED' },
    });

    const studyTime = await this.prisma.studySession.aggregate({
      where: { startedById: userId, status: 'COMPLETED' },
      _sum: { focusMinutes: true },
    });

    // Calculate streak
    const recentSessions = await this.prisma.studySession.findMany({
      where: { startedById: userId, status: 'COMPLETED' },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });

    const streakDays = this.calculateStreak(recentSessions);

    return {
      completedTasks,
      completedGoals,
      totalMinutes: studyTime._sum.focusMinutes || 0,
      streakDays,
    };
  }

  // Check if user meets achievement criteria
  private checkAchievementCriteria(
    achievement: any,
    userProgress: any,
  ): boolean {
    // Check each criterion - ALL must be met (null means no requirement)
    if (achievement.tasks && userProgress.completedTasks < achievement.tasks) {
      return false;
    }

    if (achievement.goals && userProgress.completedGoals < achievement.goals) {
      return false;
    }

    if (
      achievement.totalMinutes &&
      userProgress.totalMinutes < achievement.totalMinutes
    ) {
      return false;
    }

    if (
      achievement.streakDays &&
      userProgress.streakDays < achievement.streakDays
    ) {
      return false;
    }

    return true;
  }

  // Calculate streak days
  private calculateStreak(sessions: any[]): number {
    if (sessions.length === 0) return 0;

    let streak = 0;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    for (let i = 0; i < sessions.length; i++) {
      const sessionDate = new Date(sessions[i].createdAt);
      sessionDate.setHours(0, 0, 0, 0);

      const daysDiff = Math.floor(
        (today.getTime() - sessionDate.getTime()) / (1000 * 60 * 60 * 24),
      );

      if (daysDiff === streak) {
        streak++;
      } else {
        break;
      }
    }

    return streak;
  }

  // Award achievement to user and send notification
  private async awardAchievementToUser(userId: string, achievementId: string) {
    try {
      const achievement = await this.prisma.achievement.findUnique({
        where: { id: achievementId },
      });

      if (!achievement) return;

      // Create user achievement record
      await this.prisma.userAchievement.create({
        data: {
          userId,
          achievementId,
          unlockedAt: new Date(),
        },
      });

      // Send SSE notification
      await this.notificationsService.sendNotification(
        userId,
        'ACHIEVEMENT_UNLOCKED',
        '🎉 Achievement Unlocked!',
        `You've earned "${achievement.title}" achievement!`,
        {
          data: {
            achievementId,
            achievementTitle: achievement.title,
            badge: achievement.badge,
            icon: achievement.icon,
          },
        },
      );
    } catch (error) {
      console.error('Error awarding achievement:', error);
    }
  }
}
