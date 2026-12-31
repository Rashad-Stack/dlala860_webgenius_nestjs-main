import { MiddlewareConsumer, Module } from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { TasksController } from './tasks.controller.js';
import { AuthModule } from '../../models/auth/auth.module.js';
import { AuthMiddleware } from '../../models/auth/auth.middleware.js';
import { AchievementsModule } from '../achievements/achievements.module.js';

@Module({
  imports: [AuthModule, AchievementsModule],
  controllers: [TasksController],
  providers: [TasksService],
})
export class TasksModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(TasksController);
  }
}
