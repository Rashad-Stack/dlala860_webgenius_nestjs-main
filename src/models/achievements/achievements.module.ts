import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { AchievementsService } from './achievements.service.js';
import { AchievementsController } from './achievements.controller.js';
import { AuthModule } from '../../models/auth/auth.module.js';
import { AuthMiddleware } from '../../models/auth/auth.middleware.js';
import { NotificationModule } from '../notification/notification.module.js';

@Module({
  imports: [AuthModule, NotificationModule],
  controllers: [AchievementsController],
  providers: [AchievementsService],
  exports: [AchievementsService],
})
export class AchievementsModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes({
      path: 'achievements/my',
      method: RequestMethod.GET,
    });
  }
}
