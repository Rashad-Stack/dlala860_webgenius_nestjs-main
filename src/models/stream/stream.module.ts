import { MiddlewareConsumer, Module } from '@nestjs/common';
import { StreamService } from './stream.service.js';
import { StreamController } from './stream.controller.js';
import { AuthModule } from '../auth/auth.module.js';
import { AuthMiddleware } from '../auth/auth.middleware.js';

@Module({
  imports: [AuthModule],
  controllers: [StreamController],
  providers: [StreamService],
})
export class StreamModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(StreamController);
  }
}
