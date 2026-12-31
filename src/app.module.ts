import { Database, Resource } from '@adminjs/prisma';
import { CacheModule } from '@nestjs/cache-manager';
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import AdminJS from 'adminjs';
import * as redisStore from 'cache-manager-redis-store';
import { AdminJsModule } from './admin/admin.module.js';
import { AiCoachModule } from './ai-coach/ai-coach.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { MailerModule } from './mailer/mailer.module.js';
import { AchievementsModule } from './models/achievements/achievements.module.js';
import { AuthModule } from './models/auth/auth.module.js';
import { FriendshipModule } from './models/friendship/friendship.module.js';
import { GoalModule } from './models/goal/goal.module.js';
import { LeaderboardModule } from './models/leaderboard/leaderboard.module.js';
import { LeaderboardService } from './models/leaderboard/leaderboard.service.js';
import { MediaModule } from './models/media/media.module.js';
import { MessageModule } from './models/message/message.module.js';
import { NotificationModule } from './models/notification/notification.module.js';
import { ProgressModule } from './models/progress/progress.module.js';
import { RoomModule } from './models/room/room.module.js';
import { StreamModule } from './models/stream/stream.module.js';
import { SubscriptionModule } from './models/subscription/subscription.module.js';
import { TasksModule } from './models/tasks/tasks.module.js';
import { UserModule } from './models/user/user.module.js';
import { PrismaModule } from './prisma/prisma.module.js';

AdminJS.registerAdapter({ Database, Resource });

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    CacheModule.register({
      isGlobal: true,
      store: redisStore,
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT!) || 6379,
      password: process.env.REDIS_PASSWORD,
      ttl: 300,
    }),
    UserModule,
    AuthModule,
    AdminJsModule,
    PrismaModule,
    RoomModule,
    MediaModule,
    MailerModule,
    LeaderboardModule,
    GoalModule,
    FriendshipModule,
    StreamModule,
    SubscriptionModule,
    TasksModule,
    NotificationModule,
    MessageModule,
    ProgressModule,
    AchievementsModule,
    AiCoachModule,
  ],
  controllers: [AppController],
  providers: [AppService, LeaderboardService],
})
export class AppModule {}
