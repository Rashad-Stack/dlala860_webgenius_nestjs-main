import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { GoalService } from './goal.service.js';
import { GoalController } from './goal.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { AuthMiddleware } from '../auth/auth.middleware.js';
import { AchievementsModule } from '../achievements/achievements.module.js';

@Module({
  imports: [AuthModule, AchievementsModule],
  controllers: [GoalController],
  providers: [GoalService],
})
export class GoalModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(GoalController);
  }
}
