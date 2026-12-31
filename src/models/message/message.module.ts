import { MiddlewareConsumer, Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthMiddleware } from '../../models/auth/auth.middleware.js';
import { AuthModule } from '../../models/auth/auth.module.js';
import { MessageController } from './message.controller.js';
import { MessageGateway } from './message.gateway.js';
import { MessageService } from './message.service.js';

@Module({
  imports: [
    JwtModule.register({
      secret: process.env.JWT_SECRET!,
      signOptions: { expiresIn: '7d' },
    }),
    AuthModule,
  ],
  controllers: [MessageController],
  providers: [MessageGateway, MessageService],
})
export class MessageModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(MessageController);
  }
}
