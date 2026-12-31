import {
  Controller,
  Get,
  Post,
  Body,
  Res,
  Req,
  UseGuards,
  BadRequestException,
  HttpStatus,
  Param,
  UsePipes,
  Patch,
} from '@nestjs/common';
import { GoalService } from './goal.service.js';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { type Request, type Response } from 'express';
import { RolesGuard } from '../auth/auth.guard.js';
import { ZodValidationPipe } from 'nestjs-zod';
import { Roles } from '../../decorators/roles.decorator.js';
import { UserRole } from '@prisma/client';

@Controller('goal')
@UseGuards(RolesGuard)
export class GoalController {
  constructor(private readonly goalService: GoalService) {}

  @Post()
  @UsePipes(ZodValidationPipe)
  @Roles(UserRole.ADMIN, UserRole.MODERATOR, UserRole.SUPER_ADMIN)
  async create(
    @Body() createGoalDto: CreateGoalDto,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const currentUser = req?.user?.id;

    if (!currentUser) throw new BadRequestException('User not found');

    const result = await this.goalService.create(createGoalDto, currentUser);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Goal created successfully',
      data: result,
    });
  }

  @Get(':roomId')
  async findAll(@Param('roomId') roomId: string, @Res() res: Response) {
    if (!roomId) {
      throw new BadRequestException('Room not found');
    }

    const result = await this.goalService.findAll(roomId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Goals fetched successfully',
      data: result,
    });
  }

  @Patch(':goalId/complete')
  async completeGoal(
    @Param('goalId') goalId: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const currentUser = req?.user?.id;

    if (!currentUser) throw new BadRequestException('User not found');
    if (!goalId) throw new BadRequestException('Goal ID required');

    const result = await this.goalService.completeGoal(goalId, currentUser);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Goal completed successfully',
      data: result,
    });
  }
}
