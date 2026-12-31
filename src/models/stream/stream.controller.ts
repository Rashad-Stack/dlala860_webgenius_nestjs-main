import {
  Controller,
  Get,
  UseGuards,
  Req,
  Res,
  UnauthorizedException,
  HttpStatus,
} from '@nestjs/common';
import { StreamService } from './stream.service.js';
import { RolesGuard } from '../auth/auth.guard.js';
import { Roles } from '../../decorators/roles.decorator.js';
import { UserRole } from '@prisma/client';
import { type Request, type Response } from 'express';

@Controller('stream')
@UseGuards(RolesGuard)
export class StreamController {
  constructor(private readonly streamService: StreamService) {}

  @Get('token')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  getStreamToken(@Req() req: Request, @Res() res: Response) {
    const userId = req?.user?.id;
    if (!userId) throw new UnauthorizedException('User not found');

    const streamToken = this.streamService.generateStreamToken(userId);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Stream token generated successfully',
      data: { streamToken },
    });
  }
}
