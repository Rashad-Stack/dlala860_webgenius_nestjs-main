import { tool } from '@langchain/core/tools';
import { Injectable, Logger } from '@nestjs/common';
import z from 'zod';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class AiCoachToolService {
  private readonly logger = new Logger(AiCoachToolService.name);

  constructor(private readonly prisma: PrismaService) {}

  public readonly _add = tool(({ a, b }) => a + b, {
    name: 'add',
    description: 'Add two numbers',
    schema: z.object({
      a: z.number().describe('First number'),
      b: z.number().describe('Second number'),
    }),
  });

  public readonly _multiply = tool(({ a, b }) => a * b, {
    name: 'multiply',
    description: 'Multiply two numbers',
    schema: z.object({
      a: z.number().describe('First number'),
      b: z.number().describe('Second number'),
    }),
  });

  public readonly _divide = tool(({ a, b }) => a / b, {
    name: 'divide',
    description: 'Divide two numbers',
    schema: z.object({
      a: z.number().describe('First number'),
      b: z.number().describe('Second number'),
    }),
  });

  public readonly _setGoal = tool(
    async ({
      userId,
      roomName,
      title,
      topic,
      category,
      targetSessions,
      targetMinutes,
      dueAt,
      description,
    }) => {
      this.logger.log(`Setting goal for user: ${userId}`);

      // Step 1: Find solo private rooms
      const rooms = await this.prisma.room.findMany({
        where: {
          creatorId: userId,
          privacy: 'PRIVATE',
          roomType: 'SOLO_STUDY',
        },
      });

      // Step 2: If no rooms, ask to create one
      if (!rooms.length) {
        return "It looks like you don't have any solo study rooms yet. Would you like me to create one for you?";
      }

      // Step 3: If roomName not provided, ask for it
      if (!roomName) {
        const roomList = rooms
          .map((r, index) => `${index + 1}. ${r.name}`)
          .join('\n');
        return `I found ${rooms.length} study room${rooms.length > 1 ? 's' : ''}:\n\n${roomList}\n\nWhich room would you like to set this goal for?`;
      }

      // Step 4: Find the room by name
      const selectedRoom = rooms.find(
        (r) => r.name.toLowerCase() === roomName.toLowerCase(),
      );
      if (!selectedRoom) {
        const roomList = rooms.map((r) => `"${r.name}"`).join(', ');
        return `I couldn't find a room called "${roomName}". Your available rooms are: ${roomList}. Which one would you like to use?`;
      }

      // Step 5: Check if we have enough info to create the goal
      if (!title) {
        return `Great! Let's set up a goal for "${selectedRoom.name}". What would you like to call this goal?`;
      }

      // Step 6: Create the goal with provided or default values
      const goalData = {
        creatorId: userId,
        roomId: selectedRoom.id,
        title,
        topic: topic || title,
        category: category || 'General',
        targetSessions: targetSessions || 1,
        targetMinutes: targetMinutes || 25,
        dueAt: dueAt
          ? new Date(dueAt)
          : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // Default: 1 week from now
        description: description || `Goal: ${title}`,
      };

      const createdGoal = await this.prisma.goal.create({
        data: goalData,
      });

      const dueDate = createdGoal.dueAt
        ? new Date(createdGoal.dueAt).toLocaleDateString()
        : 'No due date set';

      return `✅ Got it! I've created your goal "${createdGoal.title}" in the "${selectedRoom.name}" room.\n\n📋 **Goal Details:**\n- **Topic:** ${createdGoal.topic}\n- **Category:** ${createdGoal.category}\n- **Target Sessions:** ${createdGoal.targetSessions}\n- **Target Minutes:** ${createdGoal.targetMinutes}\n- **Due:** ${dueDate}\n\nGood luck with your studies! 🎯`;
    },
    {
      name: 'setGoal',
      description:
        'Set a study goal for a specific solo private room. Use this when the user wants to create a goal, set a target, or plan their study sessions.',
      schema: z.object({
        userId: z.string().describe('The user ID'),
        roomName: z.string().optional().describe('Name of the study room'),
        title: z
          .string()
          .optional()
          .describe('Title of the goal (e.g., "Preparation", "Math Study")'),
        topic: z.string().optional().describe('Topic of study'),
        category: z
          .string()
          .optional()
          .describe('Category (e.g., "sessions", "study", "exam prep")'),
        targetSessions: z
          .number()
          .optional()
          .describe('Number of target study sessions'),
        targetMinutes: z
          .number()
          .optional()
          .describe('Total target minutes to study'),
        dueAt: z.string().optional().describe('Due date in ISO format'),
        description: z.string().optional().describe('Description of the goal'),
      }),
    },
  );

  public readonly _createSoloPrivateRoom = tool(
    async ({
      userId,
      name,
      topic,
      description,
      focusMinutes,
      breakMinutes,
    }) => {
      const createdRoom = await this.prisma.room.create({
        data: {
          creatorId: userId,
          name,
          topic,
          description,
          privacy: 'PRIVATE',
          roomType: 'SOLO_STUDY',
          capacity: 1,
          focusMinutes,
          breakMinutes,
        },
      });
      return `Solo private room "${createdRoom.name}" has been created.`;
    },
    {
      name: 'createSoloPrivateRoom',
      description: 'Create a solo private study room for the user.',
      schema: z.object({
        userId: z.string(),
        name: z.string(),
        topic: z.string(),
        description: z.string(),
        focusMinutes: z.number(),
        breakMinutes: z.number(),
      }),
    },
  );

  public readonly _listUserRooms = tool(
    async ({ userId }) => {
      const rooms = await this.prisma.room.findMany({
        where: {
          creatorId: userId,
        },
      });
      if (!rooms.length) {
        return "You don't have any rooms yet.";
      }
      const roomList = rooms
        .map(
          (r, index) => `${index + 1}. ${r.name} (${r.privacy}, ${r.roomType})`,
        )
        .join('\n');
      return `Here are your rooms:\n\n${roomList}`;
    },
    {
      name: 'listUserRooms',
      description: 'List all rooms created by the user.',
      schema: z.object({
        userId: z.string(),
      }),
    },
  );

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

  public readonly _getUserProgress = tool(
    async ({ userId }) => {
      this.logger.log(`Getting progress for user: ${userId}`);

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      // Get study time stats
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
      const totalMinutes = totalStudyTime._sum.focusMinutes || 0;
      const focusTimePercentage = Math.min(
        100,
        Math.round((todayMinutes / dailyGoalMinutes) * 100),
      );

      // Get task stats
      const [completedTasks, totalTasks] = await Promise.all([
        this.prisma.taskCompletion.count({ where: { userId } }),
        this.prisma.taskAssignee.count({ where: { userId } }),
      ]);

      const tasksCompletedRate =
        totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      // Get weekly study distribution
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const weeklySessions = await this.prisma.studySession.findMany({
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

      const weeklyTotal = weeklySessions.reduce(
        (sum, s) => sum + (s.focusMinutes || 0),
        0,
      );

      // Format times for readability
      const formatTime = (minutes: number): string => {
        if (minutes === 0) return 'No time recorded';
        if (minutes < 60) return `${minutes} minutes`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0
          ? `${hours}h ${mins}m`
          : `${hours} hour${hours > 1 ? 's' : ''}`;
      };

      // Build the response
      let response = `Here's a summary of your study progress:\n\n`;

      // Study Time Section
      response += `Study Time:\n`;
      response += `• Today: ${formatTime(todayMinutes)} (${focusTimePercentage}% of your daily goal)\n`;
      response += `• This week: ${formatTime(weeklyTotal)}\n`;
      response += `• All time: ${formatTime(totalMinutes)}\n\n`;

      // Streaks Section
      response += `Streaks:\n`;
      if (streaks.current > 0) {
        response += `• Current streak: ${streaks.current} day${streaks.current > 1 ? 's' : ''}\n`;
      } else {
        response += `• No active streak. Study today to start building one.\n`;
      }
      response += `• Longest streak: ${streaks.longest} day${streaks.longest !== 1 ? 's' : ''}\n\n`;

      // Tasks Section
      response += `Tasks:\n`;
      if (totalTasks > 0) {
        response += `• Completed: ${completedTasks} of ${totalTasks} (${tasksCompletedRate}%)\n`;
      } else {
        response += `• No tasks assigned yet.\n`;
      }

      // Personalized feedback
      response += `\n`;
      if (totalMinutes === 0) {
        response += `It looks like you're just getting started. `;
        response += `Would you like me to help you plan your first study session?`;
      } else if (focusTimePercentage >= 100) {
        response += `Excellent work! You've reached your daily goal. `;
        response += `Keep up this momentum, and consider setting a new challenge for yourself.`;
      } else if (focusTimePercentage >= 50) {
        response += `You're making solid progress today. `;
        response += `A bit more effort and you'll hit your daily goal.`;
      } else if (todayMinutes > 0) {
        response += `You've made a start today, which is great. `;
        response += `Try to add another session later to build consistency.`;
      } else if (streaks.current > 0) {
        response += `You have an active streak going. `;
        response += `Study today to keep it alive!`;
      } else {
        response += `You haven't studied yet today. `;
        response += `Would you like some tips to get started?`;
      }

      return response;
    },
    {
      name: 'getUserProgress',
      description:
        'Get the user study progress including study time, streaks, and task completion. Use this when the user asks about their progress, stats, how much they studied, their streaks, or their performance.',
      schema: z.object({
        userId: z.string().describe('The user ID'),
      }),
    },
  );

  public readonly _getWeeklyBreakdown = tool(
    async ({ userId }) => {
      this.logger.log(`Getting weekly breakdown for user: ${userId}`);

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

      const dayNames = [
        'Sunday',
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
      ];
      const weekData = Array(7).fill(0);

      sessions.forEach((session) => {
        const dayIndex = session.startedAt.getDay();
        weekData[dayIndex] += session.focusMinutes || 0;
      });

      const todayIndex = new Date().getDay();
      const totalWeek = weekData.reduce((a, b) => a + b, 0);
      const studiedDays = weekData.filter((m) => m > 0).length;
      const avgPerStudiedDay =
        studiedDays > 0 ? Math.round(totalWeek / studiedDays) : 0;
      const bestDayIndex = weekData.indexOf(Math.max(...weekData));

      // Format time helper
      const formatTime = (minutes: number): string => {
        if (minutes === 0) return 'No study time';
        if (minutes < 60) return `${minutes} min`;
        const hours = Math.floor(minutes / 60);
        const mins = minutes % 60;
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
      };

      // Build professional response
      let response = `Here's your study breakdown for this week:\n\n`;

      // Daily breakdown
      dayNames.forEach((day, index) => {
        const minutes = weekData[index];
        const isToday = index === todayIndex;
        const dayLabel = isToday ? `${day} (Today)` : day;
        response += `• ${dayLabel}: ${formatTime(minutes)}\n`;
      });

      response += `\n`;

      // Summary
      if (totalWeek === 0) {
        response += `You haven't logged any study sessions this week yet. `;
        response += `Would you like me to help you plan a session to get started?`;
      } else {
        response += `This week, you've studied for a total of ${formatTime(totalWeek)} across ${studiedDays} day${studiedDays > 1 ? 's' : ''}. `;
        response += `Your average session day is ${formatTime(avgPerStudiedDay)}. `;

        if (weekData[bestDayIndex] > 0) {
          response += `Your most productive day was ${dayNames[bestDayIndex]} with ${formatTime(weekData[bestDayIndex])}.`;
        }

        response += `\n\n`;

        // Personalized feedback
        if (studiedDays >= 5) {
          response += `Excellent consistency! Studying most days of the week is a great habit. Keep it up!`;
        } else if (studiedDays >= 3) {
          response += `Good progress! Try to add one or two more study days to build stronger habits.`;
        } else if (studiedDays >= 1) {
          response += `You've made a start this week. Aim to study a little each day for better retention.`;
        }
      }

      return response;
    },
    {
      name: 'getWeeklyBreakdown',
      description:
        'Get a detailed breakdown of study time for each day of the current week. Use this when the user asks about their weekly study pattern, daily breakdown, or wants to see their study schedule.',
      schema: z.object({
        userId: z.string().describe('The user ID'),
      }),
    },
  );

  public readonly _getStudyTips = tool(
    async ({ userId }) => {
      // Get user progress
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [todayStudyTime, totalStudyTime, streaks] = await Promise.all([
        this.prisma.studySession.aggregate({
          where: {
            startedById: userId,
            status: 'COMPLETED',
            startedAt: { gte: today, lt: tomorrow },
          },
          _sum: { focusMinutes: true },
        }),
        this.prisma.studySession.aggregate({
          where: { startedById: userId, status: 'COMPLETED' },
          _sum: { focusMinutes: true },
        }),
        this.calculateStreaks(userId),
      ]);

      const todayMinutes = todayStudyTime._sum.focusMinutes || 0;
      const totalMinutes = totalStudyTime._sum.focusMinutes || 0;

      // Build personalized response
      let response = '';

      // Context-aware greeting
      if (totalMinutes === 0) {
        response += `Welcome! It looks like you're just getting started on your study journey. Here are some tips to help you begin:\n\n`;
      } else if (todayMinutes === 0) {
        response += `I noticed you haven't studied yet today. Here are some tips to help you get started:\n\n`;
      } else if (streaks.current >= 5) {
        response += `You're on an impressive ${streaks.current}-day streak! Here are some tips to maintain your momentum:\n\n`;
      } else if (todayMinutes >= 60) {
        response += `Great work today! You've already studied for ${todayMinutes} minutes. Here are some tips to maximize your learning:\n\n`;
      } else {
        response += `You've made a good start today with ${todayMinutes} minutes of study. Here are some tips to keep you going:\n\n`;
      }

      // Personalized tips based on progress
      if (totalMinutes === 0) {
        // Brand new user
        response += `Getting Started:\n`;
        response += `• Start with just 10-15 minutes. Small wins build confidence.\n`;
        response += `• Choose a quiet, comfortable spot for studying.\n`;
        response += `• Set a clear, simple goal for your first session.\n`;
        response += `• Remove distractions by silencing your phone.\n`;
        response += `• Remember, the hardest part is starting. You've got this!\n`;
      } else if (todayMinutes === 0) {
        // Has studied before but not today
        response += `Getting Back on Track:\n`;
        response += `• Start with a quick 5-minute review of previous material.\n`;
        response += `• Set a timer and commit to just 15 minutes to begin.\n`;
        response += `• Use the Pomodoro technique: 25 minutes of focus, then a 5-minute break.\n`;
        response += `• Prepare your study materials before you sit down.\n`;
        response += `• A short session is better than no session at all.\n`;
      } else if (todayMinutes < 30) {
        // Light study day so far
        response += `Building Momentum:\n`;
        response += `• Try adding one more short session later today.\n`;
        response += `• Review what you learned in your earlier session.\n`;
        response += `• Take a brief walk to refresh your mind before continuing.\n`;
        response += `• Break larger topics into smaller, manageable chunks.\n`;
        response += `• Consistency is more important than long sessions.\n`;
      } else if (todayMinutes < 60) {
        // Moderate study day
        response += `Staying Focused:\n`;
        response += `• Take a proper break to recharge before your next session.\n`;
        response += `• Switch subjects or topics to keep things fresh.\n`;
        response += `• Use active recall: test yourself on what you've learned.\n`;
        response += `• Stay hydrated and have a healthy snack.\n`;
        response += `• Review your notes at the end of the day for better retention.\n`;
      } else if (streaks.current >= 5) {
        // Strong streak
        response += `Maintaining Excellence:\n`;
        response += `• Reflect on what study habits are working well for you.\n`;
        response += `• Challenge yourself with more difficult material.\n`;
        response += `• Teach what you've learned to someone else.\n`;
        response += `• Schedule rest days to prevent burnout.\n`;
        response += `• Celebrate your consistency—it's a valuable skill!\n`;
      } else {
        // Good progress
        response += `Optimizing Your Learning:\n`;
        response += `• Use spaced repetition to reinforce long-term memory.\n`;
        response += `• Mix different types of practice (reading, writing, problems).\n`;
        response += `• Set specific goals for each study session.\n`;
        response += `• Review material before sleep for better retention.\n`;
        response += `• Track your progress to stay motivated.\n`;
      }

      // Add encouragement based on streak
      response += `\n`;
      if (streaks.current >= 3) {
        response += `You're doing great with a ${streaks.current}-day streak. Keep it up!`;
      } else if (streaks.current === 1) {
        response += `You studied yesterday—one more day and you'll have a streak going!`;
      } else {
        response += `Start studying today to begin building a streak. I'm here to help!`;
      }

      return response;
    },
    {
      name: 'getStudyTips',
      description:
        "Get actionable study tips and advice personalized to the user's current progress. Use this when the user asks for tips, advice, suggestions, or help with studying.",
      schema: z.object({
        userId: z.string().describe('The user ID'),
      }),
    },
  );

  public readonly _planSession = tool(
    async ({ userId, topic, durationMinutes, breakMinutes }) => {
      // Get user progress
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);

      const [todayStudyTime, streaks] = await Promise.all([
        this.prisma.studySession.aggregate({
          where: {
            startedById: userId,
            status: 'COMPLETED',
            startedAt: { gte: today, lt: tomorrow },
          },
          _sum: { focusMinutes: true },
        }),
        this.calculateStreaks(userId),
      ]);

      const todayMinutes = todayStudyTime._sum.focusMinutes || 0;
      const topicText = topic || 'General Study';
      let duration = durationMinutes || 60;
      const breakTime = breakMinutes || 10;

      // Personalize session plan based on progress
      let advice = '';
      if (todayMinutes === 0) {
        duration = Math.min(duration, 30);
        advice = `Since you haven't studied yet today, let's start with a short, focused session to build momentum.`;
      } else if (todayMinutes < 60) {
        advice = `You've made a start today! Let's aim for a bit more focus and gradually increase your study time.`;
      } else if (streaks.current >= 3) {
        advice = `Great streak! Consider challenging yourself with a longer session or a new topic.`;
        duration = Math.max(duration, 90);
      } else {
        advice = `Keep up the consistency! This session will help you stay on track.`;
      }

      return `🗓️ **Your Study Session Plan**
- **Topic:** ${topicText}
- **Total Duration:** ${duration} minutes
- **Recommended Structure:**
  - Study for ${duration - breakTime} minutes
  - Take a ${breakTime}-minute break at the end
- **Advice:** ${advice}
- **Tips:** 
  - Prepare your materials before starting.
  - Minimize distractions.
  - Use a timer to stay on track.
  - Review your notes after the session.

Ready to begin? Good luck! 🚀`;
    },
    {
      name: 'planSession',
      description:
        'Create a personalized study session plan for the user, including topic, duration, break schedule, and advice based on current progress.',
      schema: z.object({
        userId: z.string().describe('The user ID'),
        topic: z.string().optional().describe('Topic or subject to study'),
        durationMinutes: z
          .number()
          .optional()
          .describe('Total session duration in minutes'),
        breakMinutes: z
          .number()
          .optional()
          .describe('Break duration in minutes'),
      }),
    },
  );
}
