import pkg from '@prisma/client';
import * as bcrypt from 'bcrypt';

const {
  PrismaClient,
  PrivacyVisibility,
  FriendshipStatus,
  RoomType,
  MembershipRole,
  GoalStatus,
  GoalVisibility,
  SessionType,
  SessionStatus,
  TaskStatus,
  TaskPriority,
  TaskAssignmentStatus,
  GoalProgressStatus,
  PeriodType,
  NotificationType,
} = pkg;

const prisma = new PrismaClient();

const countries = [
  'USA',
  'Canada',
  'UK',
  'Germany',
  'France',
  'Japan',
  'Australia',
  'Brazil',
  'India',
  'Bangladesh',
];
const studyFields = [
  'Computer Science',
  'Mathematics',
  'Physics',
  'Biology',
  'Chemistry',
  'Engineering',
  'Medicine',
  'Business',
  'Psychology',
  'Literature',
];
const roomTopics = [
  'JavaScript Fundamentals',
  'Data Structures',
  'Machine Learning',
  'Web Development',
  'Mobile Development',
  'Database Design',
  'System Design',
  'Algorithms',
  'React Development',
  'Node.js Backend',
];

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clear existing data
  await prisma.userNotification.deleteMany();
  await prisma.achievement.deleteMany();
  await prisma.userMetric.deleteMany();
  await prisma.goalProgress.deleteMany();
  await prisma.taskCompletion.deleteMany();
  await prisma.taskAssignee.deleteMany();
  await prisma.task.deleteMany();
  await prisma.studySession.deleteMany();
  await prisma.goal.deleteMany();
  await prisma.roomMembership.deleteMany();
  await prisma.room.deleteMany();
  await prisma.friendship.deleteMany();
  await prisma.userPrivacy.deleteMany();
  await prisma.userPreference.deleteMany();
  await prisma.user.deleteMany();

  console.log('✅ Cleared existing data');

  // Create admin user
  const admin = await prisma.user.create({
    data: {
      email: 'admin@admin.com',
      username: 'admin',
      passwordHash: await bcrypt.hash('admin123', 10),
      role: 'SUPER_ADMIN',
      name: 'Admin User',
      timezone: 'UTC',
      dateOfBirth: new Date('1990-01-01'),
      country: 'USA',
      studyField: 'Computer Science',
      bio: 'System Administrator',
      accountStatus: 'ACTIVE',
      isVerified: true,
    },
  });

  // Create regular users
  const users: any[] = [];
  for (let i = 1; i <= 20; i++) {
    const user = await prisma.user.create({
      data: {
        email: `user${i}@example.com`,
        username: `user${i}`,
        passwordHash: await bcrypt.hash('password123', 10),
        role: 'USER',
        name: `User ${i}`,
        timezone: 'UTC',
        dateOfBirth: new Date(
          1990 + Math.floor(Math.random() * 20),
          Math.floor(Math.random() * 12),
          Math.floor(Math.random() * 28) + 1,
        ),
        country: countries[Math.floor(Math.random() * countries.length)],
        studyField: studyFields[Math.floor(Math.random() * studyFields.length)],
        bio: `I'm a passionate learner studying ${studyFields[Math.floor(Math.random() * studyFields.length)]}`,
        accountStatus: 'ACTIVE',
        isVerified: Math.random() > 0.3,
      },
    });
    users.push(user);
  }

  console.log(`✅ Created ${users.length + 1} users`);

  // Create user preferences and privacy settings
  for (const user of [...users, admin]) {
    await prisma.userPreference.create({
      data: {
        userId: user.id,
        studyReminderEnabled: Math.random() > 0.3,
        goalAlertsEnabled: Math.random() > 0.2,
        breakReminderEnabled: Math.random() > 0.4,
        darkModeDefault: Math.random() > 0.5,
        defaultFocusMinutes: [25, 30, 45, 60][Math.floor(Math.random() * 4)],
        defaultBreakMinutes: [5, 10, 15][Math.floor(Math.random() * 3)],
      },
    });

    await prisma.userPrivacy.create({
      data: {
        userId: user.id,
        messagingVisibility: [
          PrivacyVisibility.EVERYONE,
          PrivacyVisibility.FRIENDS,
          PrivacyVisibility.ONLY_ME,
        ][Math.floor(Math.random() * 3)],
        profileVisibility: [
          PrivacyVisibility.EVERYONE,
          PrivacyVisibility.FRIENDS,
        ][Math.floor(Math.random() * 2)],
      },
    });
  }

  // Create friendships
  const createdFriendships = new Set();
  for (let i = 0; i < 30; i++) {
    const requester = users[Math.floor(Math.random() * users.length)];
    const addressee = users[Math.floor(Math.random() * users.length)];
    const key = `${requester.id}-${addressee.id}`;

    if (requester.id !== addressee.id && !createdFriendships.has(key)) {
      try {
        await prisma.friendship.create({
          data: {
            requesterId: requester.id,
            addresseeId: addressee.id,
            status: [
              FriendshipStatus.PENDING,
              FriendshipStatus.ACCEPTED,
              FriendshipStatus.ACCEPTED,
            ][Math.floor(Math.random() * 3)],
            source: ['ROOM', 'SEARCH', 'SUGGESTION'][
              Math.floor(Math.random() * 3)
            ],
            message: Math.random() > 0.5 ? "Hey! Let's study together!" : null,
          },
        });
        createdFriendships.add(key);
      } catch (error) {
        console.error('🚀 ~ seed-test-data.ts:186 ~ main ~ error:', error);
      }
    }
  }

  console.log('✅ Created friendships');

  // Create rooms
  const rooms: any[] = [];
  for (let i = 1; i <= 15; i++) {
    const creator = users[Math.floor(Math.random() * users.length)];
    const room = await prisma.room.create({
      data: {
        creatorId: creator.id,
        name: `Study Room ${i}`,
        topic: roomTopics[Math.floor(Math.random() * roomTopics.length)],
        description: `A focused study room for ${roomTopics[Math.floor(Math.random() * roomTopics.length)]}`,
        privacy: Math.random() > 0.3 ? 'PUBLIC' : 'PRIVATE',
        roomType: [
          RoomType.SOLO_STUDY,
          RoomType.OPEN_STUDY,
          RoomType.GROUP_STUDY,
          RoomType.POMODORO,
        ][Math.floor(Math.random() * 4)],
        capacity: Math.floor(Math.random() * 20) + 5,
        focusMinutes: [25, 30, 45, 60][Math.floor(Math.random() * 4)],
        breakMinutes: [5, 10, 15][Math.floor(Math.random() * 3)],
        isFeatured: Math.random() > 0.8,
      },
    });
    rooms.push(room);

    // Add room memberships
    const memberCount = Math.floor(Math.random() * 8) + 2;
    const selectedUsers = users
      .sort(() => 0.5 - Math.random())
      .slice(0, memberCount);

    for (const user of selectedUsers) {
      try {
        await prisma.roomMembership.create({
          data: {
            roomId: room.id,
            userId: user.id,
            role:
              user.id === creator.id
                ? MembershipRole.OWNER
                : [MembershipRole.MEMBER, MembershipRole.ADMIN][
                    Math.floor(Math.random() * 2)
                  ],
            status: 'ACTIVE',
          },
        });
      } catch (error) {
        console.error('🚀 ~ seed-test-data.ts:242 ~ main ~ error:', error);
      }
    }
  }

  console.log(`✅ Created ${rooms.length} rooms with memberships`);

  // Create goals
  const goals: any[] = [];
  for (let i = 0; i < 40; i++) {
    const creator = users[Math.floor(Math.random() * users.length)];
    const room = rooms[Math.floor(Math.random() * rooms.length)];

    const goal = await prisma.goal.create({
      data: {
        creatorId: creator.id,
        roomId: room.id,
        title: `Study Goal ${i + 1}`,
        topic: roomTopics[Math.floor(Math.random() * roomTopics.length)],
        category: ['Learning', 'Practice', 'Project', 'Exam Prep'][
          Math.floor(Math.random() * 4)
        ],
        targetSessions: Math.floor(Math.random() * 20) + 5,
        targetMinutes: Math.floor(Math.random() * 500) + 100,
        dueAt: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000),
        status: [
          GoalStatus.ACTIVE,
          GoalStatus.ACTIVE,
          GoalStatus.ACTIVE,
          GoalStatus.COMPLETED,
        ][Math.floor(Math.random() * 4)],
        visibility: [
          GoalVisibility.PRIVATE,
          GoalVisibility.ROOM,
          GoalVisibility.PUBLIC,
        ][Math.floor(Math.random() * 3)],
        description: `Detailed description for goal ${i + 1}`,
      },
    });
    goals.push(goal);
  }

  console.log(`✅ Created ${goals.length} goals`);

  // Create study sessions
  const createdSessions = new Set();
  const sessions: any[] = [];

  // Create today's sessions first
  for (let i = 0; i < 10; i++) {
    const room = rooms[Math.floor(Math.random() * rooms.length)];
    const starter = users[Math.floor(Math.random() * users.length)];
    const key = `${room.id}-${starter.id}`;

    if (!createdSessions.has(key)) {
      const todaySession = await prisma.studySession.create({
        data: {
          roomId: room.id,
          startedById: starter.id,
          sessionType: SessionType.FOCUS,
          status: SessionStatus.COMPLETED,
          focusMinutes: Math.floor(Math.random() * 120) + 15,
          startedAt: new Date(),
          endedAt: new Date(Date.now() + Math.random() * 2 * 60 * 60 * 1000),
          summary: `Today's study session ${i + 1}`,
        },
      });
      sessions.push(todaySession);
      createdSessions.add(key);
    }
  }

  // Create past sessions
  for (let i = 0; i < 40; i++) {
    const room = rooms[Math.floor(Math.random() * rooms.length)];
    const starter = users[Math.floor(Math.random() * users.length)];
    const key = `${room.id}-${starter.id}`;

    if (!createdSessions.has(key)) {
      const session = await prisma.studySession.create({
        data: {
          roomId: room.id,
          startedById: starter.id,
          sessionType: [
            SessionType.FOCUS,
            SessionType.POMODORO,
            SessionType.OPEN_SESSION,
            SessionType.GROUP_SESSION,
          ][Math.floor(Math.random() * 4)],
          status: [
            SessionStatus.COMPLETED,
            SessionStatus.COMPLETED,
            SessionStatus.LIVE,
            SessionStatus.CANCELED,
          ][Math.floor(Math.random() * 4)],
          focusMinutes: Math.floor(Math.random() * 120) + 15,
          startedAt: new Date(
            Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000,
          ),
          endedAt:
            Math.random() > 0.3
              ? new Date(Date.now() - Math.random() * 6 * 24 * 60 * 60 * 1000)
              : null,
          summary: `Study session summary ${i + 1}`,
        },
      });
      sessions.push(session);
      createdSessions.add(key);
    }
  }

  console.log(`✅ Created ${sessions.length} study sessions`);

  // Create tasks
  const tasks: any[] = [];
  for (let i = 0; i < 60; i++) {
    const room = rooms[Math.floor(Math.random() * rooms.length)];

    const task = await prisma.task.create({
      data: {
        roomId: room.id,
        title: `Task ${i + 1}`,
        description: `Detailed description for task ${i + 1}`,
        status: [TaskStatus.TODO, TaskStatus.IN_PROGRESS, TaskStatus.DONE][
          Math.floor(Math.random() * 3)
        ],
        priority: [
          TaskPriority.LOW,
          TaskPriority.NORMAL,
          TaskPriority.HIGH,
          TaskPriority.URGENT,
        ][Math.floor(Math.random() * 4)],
        dueAt:
          Math.random() > 0.5
            ? new Date(Date.now() + Math.random() * 14 * 24 * 60 * 60 * 1000)
            : null,
        estimatedMinutes: Math.floor(Math.random() * 180) + 30,
        orderIndex: i,
      },
    });
    tasks.push(task);

    // Add task assignees
    const assigneeCount = Math.floor(Math.random() * 3) + 1;
    const selectedUsers = users
      .sort(() => 0.5 - Math.random())
      .slice(0, assigneeCount);

    for (const user of selectedUsers) {
      await prisma.taskAssignee.create({
        data: {
          taskId: task.id,
          userId: user.id,
          status: [
            TaskAssignmentStatus.ASSIGNED,
            TaskAssignmentStatus.ACCEPTED,
            TaskAssignmentStatus.COMPLETED,
          ][Math.floor(Math.random() * 3)],
          completionPercent: Math.floor(Math.random() * 101),
        },
      });
    }
  }

  console.log(`✅ Created ${tasks.length} tasks with assignees`);

  // Create task completions
  for (let i = 0; i < 30; i++) {
    const task = tasks[Math.floor(Math.random() * tasks.length)];
    const user = users[Math.floor(Math.random() * users.length)];
    const session = sessions[Math.floor(Math.random() * sessions.length)];

    try {
      await prisma.taskCompletion.create({
        data: {
          taskId: task.id,
          userId: user.id,
          studySessionId: session.id,
          timeSpent: Math.floor(Math.random() * 120) + 15,
          notes: `Completion notes for task completion ${i + 1}`,
        },
      });
    } catch (error) {
      console.error('🚀 ~ seed-test-data.ts:401 ~ main ~ error:', error);
    }
  }

  // Create goal progress
  for (let i = 0; i < 35; i++) {
    const goal = goals[Math.floor(Math.random() * goals.length)];
    const user = users[Math.floor(Math.random() * users.length)];
    const session = sessions[Math.floor(Math.random() * sessions.length)];

    try {
      await prisma.goalProgress.create({
        data: {
          goalId: goal.id,
          userId: user.id,
          studySessionId: session.id,
          status: [
            GoalProgressStatus.IN_PROGRESS,
            GoalProgressStatus.COMPLETED,
          ][Math.floor(Math.random() * 2)],
          completedTasks: Math.floor(Math.random() * 10),
        },
      });
    } catch (error) {
      console.error('🚀 ~ seed-test-data.ts:427 ~ main ~ error:', error);
    }
  }

  console.log('✅ Created task completions and goal progress');

  // Create user metrics
  for (const user of users) {
    const periodTypes = [
      PeriodType.DAILY,
      PeriodType.WEEKLY,
      PeriodType.MONTHLY,
      PeriodType.ALL_TIME,
    ];

    for (const periodType of periodTypes) {
      await prisma.userMetric.create({
        data: {
          userId: user.id,
          periodType: periodType,
          periodStart: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
          periodEnd: new Date(),
          totalFocusMinutes: Math.floor(Math.random() * 500) + 100,
          sessionsCompleted: Math.floor(Math.random() * 20) + 5,
          tasksCompleted: Math.floor(Math.random() * 15) + 3,
          tasksCreated: Math.floor(Math.random() * 20) + 5,
          goalsCompleted: Math.floor(Math.random() * 5) + 1,
          goalsActive: Math.floor(Math.random() * 8) + 2,
          streakLength: Math.floor(Math.random() * 30),
          score: Math.random() * 1000 + 100,
          consistencyScore: Math.random() * 100,
          productivityScore: Math.random() * 100,
          engagementScore: Math.random() * 100,
        },
      });
    }
  }

  console.log('✅ Created user metrics');
  // SOLO_STUDY
  // OPEN_STUDY
  // GROUP_STUDY
  // POMODORO

  // Create achievements
  const achievements = [
    {
      title: 'First Steps',
      description: 'Complete your first study session',
      icon: 'https://via.placeholder.com/50',
      badge: 'FIRST_SESSION',
      category: RoomType.GROUP_STUDY,
      points: 10,
      criteria: {
        type: 'STUDY_HOURS',
        value: 1,
      },
    },
    {
      title: 'Week Warrior',
      description: 'Study for 7 consecutive days',
      icon: 'https://via.placeholder.com/50',
      badge: 'WEEK_STREAK',
      category: RoomType.GROUP_STUDY,
      points: 50,
      criteria: {
        type: 'STUDY_STREAK_DAYS',
        value: 7,
      },
    },
    {
      title: 'Goal Master',
      description: 'Complete 10 goals',
      icon: 'https://via.placeholder.com/50',
      badge: 'GOAL_MASTER',
      category: RoomType.OPEN_STUDY,
      points: 100,
      criteria: {
        type: 'GOALS_COMPLETED',
        value: 10,
      },
    },
    {
      title: 'Task Crusher',
      description: 'Complete 50 tasks',
      icon: 'https://via.placeholder.com/50',
      badge: 'TASK_CRUSHER',
      category: RoomType.OPEN_STUDY,
      points: 75,
      criteria: {
        type: 'TASKS_COMPLETED',
        value: 50,
      },
    },
    {
      title: 'Social Butterfly',
      description: 'Join 5 different study rooms',
      icon: 'https://via.placeholder.com/50',
      badge: 'SOCIAL_BUTTERFLY',
      category: RoomType.OPEN_STUDY,
      points: 40,
      criteria: {
        type: 'ROOMS_JOINED',
        value: 5,
      },
    },
  ];

  for (const achievement of achievements) {
    await prisma.achievement.create({
      data: achievement,
    });
  }

  // Create notifications
  for (let i = 0; i < 40; i++) {
    const user = users[Math.floor(Math.random() * users.length)];

    await prisma.userNotification.create({
      data: {
        userId: user.id,
        type: [
          NotificationType.FOLLOW_REQUEST,
          NotificationType.STUDY_REMINDER,
          NotificationType.TASK_COMPLETED,
          NotificationType.ACHIEVEMENT_UNLOCKED,
        ][Math.floor(Math.random() * 4)],
        title: `Notification ${i + 1}`,
        body: `This is notification body ${i + 1}`,
        readAt: Math.random() > 0.4 ? new Date() : null,
      },
    });
  }

  console.log('✅ Created achievements and notifications');

  console.log('🎉 Database seeding completed successfully!');
  console.log(`
📊 Summary:
- Users: ${users.length + 1} (including admin)
- Rooms: ${rooms.length}
- Goals: ${goals.length}
- Tasks: ${tasks.length}
- Study Sessions: ${sessions.length}
- Achievements: ${achievements.length}
- Notifications: 40
- User Metrics: ${users.length * 4}

🔑 Admin Login:
Email: admin@admin.com
Password: admin123

👤 Test User Login:
Email: user1@example.com
Password: password123
  `);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('❌ Seeding failed:', e);
    await prisma.$disconnect();
    process.exit(1);
  });
