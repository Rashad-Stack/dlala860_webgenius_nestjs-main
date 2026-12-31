import { MiddlewareConsumer, Module } from '@nestjs/common';
import { ProgressService } from './progress.service.js';
import { ProgressController } from './progress.controller.js';
import { AuthModule } from '../../models/auth/auth.module.js';
import { PrismaModule } from '../../prisma/prisma.module.js';
import { AuthMiddleware } from '../../models/auth/auth.middleware.js';

@Module({
  imports: [AuthModule, PrismaModule],
  controllers: [ProgressController],
  providers: [ProgressService],
})
export class ProgressModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(AuthMiddleware).forRoutes(ProgressController);
  }
}
