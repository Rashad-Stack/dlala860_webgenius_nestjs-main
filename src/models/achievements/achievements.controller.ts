import {
  Controller,
  Get,
  HttpStatus,
  Req,
  Res,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { AchievementsService } from './achievements.service.js';
import type { Request, Response } from 'express';
import { RolesGuard } from '../auth/auth.guard.js';
import { Roles } from '../../decorators/roles.decorator.js';
import { UserRole } from '@prisma/client';

@Controller('achievements')
@UseGuards(RolesGuard)
export class AchievementsController {
  constructor(private readonly achievementsService: AchievementsService) {}

  // Public: Get all achievements
  @Get()
  async findAll(@Res() res: Response) {
    const result = await this.achievementsService.findAll();

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Achievements fetched successfully',
      data: result,
    });
  }

  // User: Get my achievements
  @Get('my')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async getMyAchievements(@Req() req: Request, @Res() res: Response) {
    const userId = req?.user?.id;
    if (!userId) throw new BadRequestException('User not found');

    const result = await this.achievementsService.findMy(userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Your achievements fetched successfully',
      data: result,
    });
  }
}
