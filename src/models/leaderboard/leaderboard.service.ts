import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class LeaderboardService {
  constructor(private readonly prisma: PrismaService) {}

  async getLeaderboard(period: 'week' | 'month' | 'all' = 'week') {
    const [topPerformers, topStudents] = await Promise.all([
      this.getTopPerformers(),
      this.getTopStudents(period),
    ]);

    return {
      topPerformers,
      topStudents: {
        period,
        rankings: topStudents,
      },
    };
  }

  private async getTopPerformers() {
    const now = new Date();
    const weekStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - now.getDay(),
    );
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // This Week's Top
    const thisWeekTop = await this.prisma.studySession.groupBy({
      by: ['startedById'],
      where: {
        startedAt: { gte: weekStart },
        status: 'COMPLETED',
      },
      _sum: { focusMinutes: true },
      orderBy: { _sum: { focusMinutes: 'desc' } },
      take: 1,
    });

    // Most Consistent - user with most completed sessions this week
    const mostConsistent = await this.prisma.studySession.groupBy({
      by: ['startedById'],
      where: {
        startedAt: { gte: weekStart },
        status: 'COMPLETED',
      },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 1,
    });

    // Rising Star - most focus minutes this month
    const risingStar = await this.prisma.studySession.groupBy({
      by: ['startedById'],
      where: {
        startedAt: { gte: monthStart },
        status: 'COMPLETED',
      },
      _sum: { focusMinutes: true },
      orderBy: { _sum: { focusMinutes: 'desc' } },
      take: 1,
    });

    // Get user details
    const [weekTopUser, consistentUser, risingUser] = await Promise.all([
      thisWeekTop[0]
        ? this.prisma.user.findUnique({
            where: { id: thisWeekTop[0].startedById },
            select: { id: true, name: true, avatarUrl: true },
          })
        : null,
      mostConsistent[0]
        ? this.prisma.user.findUnique({
            where: { id: mostConsistent[0].startedById },
            select: { id: true, name: true, avatarUrl: true },
          })
        : null,
      risingStar[0]
        ? this.prisma.user.findUnique({
            where: { id: risingStar[0].startedById },
            select: { id: true, name: true, avatarUrl: true },
          })
        : null,
    ]);

    return {
      thisWeekTop: weekTopUser
        ? {
            user: weekTopUser,
            value: Math.floor((thisWeekTop[0]._sum.focusMinutes || 0) / 60),
            unit: 'hrs',
          }
        : null,
      mostConsistent: consistentUser
        ? {
            user: consistentUser,
            value: mostConsistent[0]._count.id,
            unit: 'Day Streak',
          }
        : null,
      risingStar: risingUser
        ? {
            user: risingUser,
            value: Math.floor((risingStar[0]._sum.focusMinutes || 0) / 60),
            unit: 'hrs in this month',
          }
        : null,
    };
  }

  async getTopStudents(period: 'week' | 'month' | 'all') {
    const dateFilter = this.getDateFilter(period);

    // Get top users by focus minutes
    const topUsersByMinutes = await this.prisma.studySession.groupBy({
      by: ['startedById'],
      where: {
        startedAt: { gte: dateFilter },
        status: 'COMPLETED',
      },
      _sum: { focusMinutes: true },
      _count: { id: true },
      orderBy: { _sum: { focusMinutes: 'desc' } },
      take: 10,
    });

    // Get task completions for these users
    const userIds = topUsersByMinutes.map((u) => u.startedById);
    const taskCompletions = await this.prisma.taskCompletion.groupBy({
      by: ['userId'],
      where: {
        userId: { in: userIds },
        completedAt: { gte: dateFilter },
      },
      _count: { id: true },
    });

    // Get user details
    const users = await this.prisma.user.findMany({
      where: { id: { in: userIds } },
      select: { id: true, name: true, avatarUrl: true },
    });

    // Combine data
    return topUsersByMinutes.map((userStat, index) => {
      const user = users.find((u) => u.id === userStat.startedById);
      const taskCount =
        taskCompletions.find((tc) => tc.userId === userStat.startedById)?._count
          .id || 0;

      return {
        rank: index + 1,
        user: user || {
          id: userStat.startedById,
          name: 'Unknown',
          avatarUrl: null,
        },
        streak: {
          length: userStat._count.id,
          unit: 'day',
        },
        study: {
          hours: Math.floor((userStat._sum.focusMinutes || 0) / 60),
          minutes: (userStat._sum.focusMinutes || 0) % 60,
        },
        tasksCompleted: taskCount,
      };
    });
  }

  private getDateFilter(period: 'week' | 'month' | 'all'): Date {
    const now = new Date();

    switch (period) {
      case 'week':
        return new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - now.getDay(),
        );
      case 'month':
        return new Date(now.getFullYear(), now.getMonth(), 1);
      case 'all':
        return new Date(0);
      default:
        return new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate() - now.getDay(),
        );
    }
  }
}
