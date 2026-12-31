import { Controller, Get, Query } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service.js';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private readonly leaderboardService: LeaderboardService) {}

  @Get()
  async getLeaderboard(@Query('period') period?: string) {
    const validPeriods = ['week', 'month', 'all'] as const;
    const periodType = validPeriods.includes(period as any)
      ? (period as 'week' | 'month' | 'all')
      : 'week';

    return this.leaderboardService.getLeaderboard(periodType);
  }

  @Get('top-students')
  async getTopStudents(@Query('period') period?: string) {
    const validPeriods = ['week', 'month', 'all'] as const;
    const periodType = validPeriods.includes(period as any)
      ? (period as 'week' | 'month' | 'all')
      : 'week';

    return this.leaderboardService.getTopStudents(periodType);
  }
}
