import { MiddlewareConsumer, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthMiddleware } from '../models/auth/auth.middleware.js';
import { AuthModule } from '../models/auth/auth.module.js';
import { AiCoachToolService } from './ai-coach-tools.service.js';
import { AiCoachController } from './ai-coach.controller.js';
import { AiCoachService } from './ai-coach.service.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET!,
      signOptions: { expiresIn: '7d' },
    }),
    AuthModule,
  ],
  controllers: [AiCoachController],
  providers: [AiCoachService, AiCoachToolService],
})
export class AiCoachModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(AiCoachController);
  }
}
