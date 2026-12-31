import {
  MiddlewareConsumer,
  Module,
  NestModule,
  RequestMethod,
} from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';
import { JwtModule } from '@nestjs/jwt';
import { AuthMiddleware } from './auth.middleware.js';
import { RolesGuard } from './auth.guard.js';
import { MailerModule } from '../../mailer/mailer.module.js';
import { PrismaModule } from '../../prisma/prisma.module.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET!,
      signOptions: { expiresIn: '7d' },
    }),
    MailerModule,
    PrismaModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthMiddleware, RolesGuard],
  exports: [AuthService, AuthMiddleware, RolesGuard, JwtModule],
})
export class AuthModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(AuthMiddleware)
      .forRoutes({ path: 'auth/set-new-password', method: RequestMethod.POST });
  }
}
