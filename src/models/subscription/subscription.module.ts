import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthMiddleware } from '../auth/auth.middleware.js';

import { AuthModule } from '../auth/auth.module.js';
import { PlanController } from './plan.controller.js';
import { PlanService } from './plan.service.js';
import { StripeService } from './stripe.service.js';
import { SubscriptionController } from './subscription.controller.js';
import { SubscriptionService } from './subscription.service.js';

@Module({
  imports: [AuthModule, ConfigModule, PrismaModule],
  controllers: [SubscriptionController, PlanController],
  providers: [SubscriptionService, StripeService, PlanService],
  exports: [SubscriptionService, StripeService, PlanService],
})
export class SubscriptionModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: 'subscription/create', method: RequestMethod.POST });
  }
}
