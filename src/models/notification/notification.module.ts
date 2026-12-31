import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationService } from './notification.service.js';
import { NotificationController } from './notification.controller.js';
import { AuthModule } from '../../models/auth/auth.module.js';
import { AuthMiddleware } from '../../models/auth/auth.middleware.js';
import { NotificationScheduler } from './notification.scheduler.js';

@Module({
  imports: [AuthModule, ScheduleModule.forRoot()],
  controllers: [NotificationController],
  providers: [NotificationService, NotificationScheduler],
  exports: [NotificationService],
})
export class NotificationModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(NotificationController);
  }
}
