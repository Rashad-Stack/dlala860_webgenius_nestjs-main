import {
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Req,
  Res,
  Sse,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { NotificationType, UserRole } from '@prisma/client';
import type { Request, Response } from 'express';
import { map, Observable } from 'rxjs';
import { Roles } from '../../decorators/roles.decorator.js';
import { RolesGuard } from '../../models/auth/auth.guard.js';
import { NotificationService } from './notification.service.js';

type TCustomMessageEvent = {
  type: NotificationType;
  data: string;
};

@Controller('notification')
@UseGuards(RolesGuard)
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Sse('sse')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  sse(@Req() req: Request): Observable<TCustomMessageEvent> {
    const userId = req?.user?.id;

    if (!userId) {
      throw new UnauthorizedException('User not found');
    }

    return this.notificationService.subscribe(userId).pipe(
      map((payload) => ({
        type: payload.type,
        title: payload.title,
        data: payload.body,
      })),
    );
  }

  @Get('all')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async findAll(@Req() req: Request, @Res() res: Response) {
    const userId = req?.user?.id;
    if (!userId) {
      throw new UnauthorizedException('User not found');
    }
    const result = await this.notificationService.findAll(userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Notifications fetched successfully',
      data: result,
    });
  }

  @Post('read/:notificationId')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async readNotification(
    @Param('notificationId') notificationId: string,
    @Res() res: Response,
  ) {
    const result =
      await this.notificationService.readNotification(notificationId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Notification read successfully',
      data: result,
    });
  }
}
