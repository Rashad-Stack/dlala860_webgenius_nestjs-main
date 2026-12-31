import {
  Controller,
  Get,
  HttpStatus,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { ProgressService } from './progress.service.js';
import { RolesGuard } from '../../models/auth/auth.guard.js';
import type { Request, Response } from 'express';

@Controller('progress')
@UseGuards(RolesGuard)
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get()
  async userProgressCard(@Req() req: Request, @Res() res: Response) {
    const user = req?.user;
    if (!user) throw new UnauthorizedException('User not found');

    const progress = await this.progressService.userProgressCard(user.id);
    const roomTypeDistribution =
      await this.progressService.getRoomTypeDistribution(user.id);
    const recentJoinedRooms = await this.progressService.getRecentJoinedRooms(
      user.id,
    );

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Progress data fetched successfully',
      data: {
        progressCard: progress,
        roomTypeDistribution,
        recentStudySessions: recentJoinedRooms,
      },
    });
  }

  @Get('chart')
  async userProgressChart(@Req() req: Request, @Res() res: Response) {
    const user = req?.user;
    if (!user) throw new UnauthorizedException('User not found');

    const weeklyStudyTimeDistribution =
      await this.progressService.getWeeklyStudyTimeDistribution(user.id);
    const lastFourWeeksStudyTime =
      await this.progressService.getLastFourWeeksStudyTime(user.id);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Progress data fetched successfully',
      data: {
        weeklyStudyTimeDistribution,
        lastFourWeeksStudyTime,
      },
    });
  }
}
