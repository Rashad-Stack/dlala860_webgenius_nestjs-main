import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  private async calculateStreaks(userId: string) {
    const sessions = await this.prisma.studySession.findMany({
      where: { startedById: userId, status: 'COMPLETED' },
      select: { startedAt: true },
      orderBy: { startedAt: 'desc' },
    });

    if (sessions.length === 0) return { current: 0, longest: 0 };

    const dates: string[] = [];
    const seen = new Set<string>();

    for (const session of sessions) {
      const dateStr = session.startedAt.toDateString();
      if (!seen.has(dateStr)) {
        seen.add(dateStr);
        dates.push(dateStr);
      }
    }

    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 1;

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    if (dates[0] === today || dates[0] === yesterday) {
      currentStreak = 1;
      for (let i = 1; i < dates.length; i++) {
        const prevDate = new Date(dates[i - 1]);
        const currDate = new Date(dates[i]);
        const diffDays = Math.floor(
          (prevDate.getTime() - currDate.getTime()) / 86400000,
        );

        if (diffDays === 1) {
          currentStreak++;
        } else {
          break;
        }
      }
    }

    for (let i = 1; i < dates.length; i++) {
      const prevDate = new Date(dates[i - 1]);
      const currDate = new Date(dates[i]);
      const diffDays = Math.floor(
        (prevDate.getTime() - currDate.getTime()) / 86400000,
      );

      if (diffDays === 1) {
        tempStreak++;
      } else {
        longestStreak = Math.max(longestStreak, tempStreak);
        tempStreak = 1;
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);

    return { current: currentStreak, longest: longestStreak };
  }

  async userProgressCard(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [totalStudyTime, todayStudyTime] = await Promise.all([
      this.prisma.studySession.aggregate({
        where: { startedById: userId, status: 'COMPLETED' },
        _sum: { focusMinutes: true },
      }),
      this.prisma.studySession.aggregate({
        where: {
          startedById: userId,
          status: 'COMPLETED',
          startedAt: { gte: today, lt: tomorrow },
        },
        _sum: { focusMinutes: true },
      }),
    ]);

    const streaks = await this.calculateStreaks(userId);
    const dailyGoalMinutes = 120;
    const todayMinutes = todayStudyTime._sum.focusMinutes || 0;
    const focusTimePercentage = Math.min(
      100,
      Math.round((todayMinutes / dailyGoalMinutes) * 100),
    );

    const [completedTasks, totalTasks] = await Promise.all([
      this.prisma.taskCompletion.count({ where: { userId } }),
      this.prisma.taskAssignee.count({ where: { userId } }),
    ]);

    const tasksCompletedRate =
      totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      studyTime: {
        total: totalStudyTime._sum.focusMinutes || 0,
        today: todayMinutes,
      },
      streaks: {
        current: streaks.current,
        longest: streaks.longest,
      },
      focusTimePercentage,
      tasks: {
        completed: completedTasks,
        total: totalTasks,
        completionRate: tasksCompletedRate,
      },
    };
  }

  async getRoomTypeDistribution(userId: string) {
    const roomTypes = await this.prisma.roomMembership.groupBy({
      by: ['roomId'],
      where: {
        userId,
      },
      _count: true,
    });

    const roomIds = roomTypes.map((rt) => rt.roomId);

    const rooms = await this.prisma.room.groupBy({
      by: ['roomType'],
      where: {
        id: { in: roomIds },
        isDeleted: false,
      },
      _count: true,
    });

    return rooms.map((room) => ({
      type: room.roomType,
      value: room._count,
    }));
  }

  async getRecentJoinedRooms(userId: string) {
    const recentMemberships = await this.prisma.roomMembership.findMany({
      where: {
        userId,
      },
      orderBy: { joinedAt: 'desc' },
      take: 2,
      include: {
        room: {
          select: {
            id: true,
            name: true,
            _count: {
              select: {
                memberships: {
                  where: { status: 'ACTIVE' },
                },
              },
            },
          },
        },
      },
    });

    return recentMemberships.map((membership) => ({
      id: membership.room.id,
      name: membership.room.name,
      membersCount: membership.room._count.memberships,
    }));
  }

  async getWeeklyStudyTimeDistribution(userId: string) {
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);

    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 7);

    const sessions = await this.prisma.studySession.findMany({
      where: {
        startedById: userId,
        status: 'COMPLETED',
        startedAt: { gte: weekStart, lt: weekEnd },
      },
      select: {
        startedAt: true,
        focusMinutes: true,
      },
    });

    const weekData = Array(7).fill(0);
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    sessions.forEach((session) => {
      const dayIndex = session.startedAt.getDay();
      weekData[dayIndex] += session.focusMinutes || 0;
    });

    return dayNames.map((day, index) => ({
      day,
      minutes: weekData[index],
    }));
  }

  async getLastFourWeeksStudyTime(userId: string) {
    const now = new Date();
    const fourWeeksAgo = new Date(now);
    fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
    fourWeeksAgo.setHours(0, 0, 0, 0);

    const sessions = await this.prisma.studySession.findMany({
      where: {
        startedById: userId,
        status: 'COMPLETED',
        startedAt: { gte: fourWeeksAgo, lte: now },
      },
      select: {
        startedAt: true,
        focusMinutes: true,
      },
    });

    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const weeks: {
      week: string;
      timeDistribution: { day: string; minutes: number }[];
      startDate: string;
    }[] = [];

    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(weekStart.getDate() - i * 7 - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);

      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const weekSessions = sessions.filter(
        (s) => s.startedAt >= weekStart && s.startedAt < weekEnd,
      );

      const dailyData = Array(7).fill(0);
      weekSessions.forEach((session) => {
        const dayIndex = session.startedAt.getDay();
        dailyData[dayIndex] += session.focusMinutes || 0;
      });

      weeks.push({
        week: `Week ${4 - i}`,
        timeDistribution: dayNames.map((day, index) => ({
          day,
          minutes: dailyData[index],
        })),
        startDate: weekStart.toISOString().split('T')[0],
      });
    }

    return weeks;
  }
}
