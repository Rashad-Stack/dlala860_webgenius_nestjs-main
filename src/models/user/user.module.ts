import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { UserController } from './user.controller.js';
import { UserService } from './user.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { AuthMiddleware } from '../auth/auth.middleware.js';
import { JwtModule } from '@nestjs/jwt';
import { FlagService } from '../../services/flag.service.js';
import { SubscriptionModule } from '../subscription/subscription.module.js';

@Module({
  imports: [
    AuthModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET!,
      signOptions: { expiresIn: '7d' },
    }),
    SubscriptionModule,
  ],
  controllers: [UserController],
  providers: [UserService, FlagService, JwtModule],
})

// export class UserModule {}
export class UserModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes(
        { path: 'user/me', method: RequestMethod.GET },
        { path: 'user/me/stats', method: RequestMethod.GET },
        { path: 'user/block-by-me', method: RequestMethod.GET },
        { path: 'user/blocked-me', method: RequestMethod.GET },
        { path: 'user/:id', method: RequestMethod.PATCH },
        { path: 'user/:id', method: RequestMethod.DELETE },
      );
  }
}
