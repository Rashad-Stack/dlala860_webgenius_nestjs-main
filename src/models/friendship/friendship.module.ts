import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { FlagService } from '../../services/flag.service.js';
import { AuthMiddleware } from '../auth/auth.middleware.js';
import { AuthModule } from '../auth/auth.module.js';
import { NotificationModule } from '../notification/notification.module.js';
import { StripeService } from '../subscription/stripe.service.js';
import { UserService } from '../user/user.service.js';
import { FriendshipController } from './friendship.controller.js';
import { FriendshipGateway } from './friendship.gateway.js';
import { FriendshipService } from './friendship.service.js';

@Module({
  imports: [AuthModule, NotificationModule],
  controllers: [FriendshipController],
  providers: [
    FriendshipService,
    FriendshipGateway,
    UserService,
    FlagService,
    StripeService,
  ],
})
export class FriendshipModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(FriendshipController);
  }
}
