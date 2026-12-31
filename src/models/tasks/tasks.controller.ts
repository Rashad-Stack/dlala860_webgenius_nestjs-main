import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  BadRequestException,
  HttpStatus,
  Res,
  Req,
} from '@nestjs/common';
import { TasksService } from './tasks.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { RolesGuard } from '../../models/auth/auth.guard.js';
import { Roles } from '../../decorators/roles.decorator.js';
import { UserRole } from '@prisma/client';
import type { Request, Response } from 'express';

@Controller('tasks')
@UseGuards(RolesGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post(':roomId')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR, UserRole.SUPER_ADMIN)
  async createTask(
    @Param('roomId') roomId: string,
    @Body() payload: CreateTaskDto[],
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const currentUser = req?.user?.id;

    if (!currentUser) throw new BadRequestException('User not found');

    const result = await this.tasksService.createTask(
      roomId,
      currentUser,
      payload,
    );

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Tasks created successfully',
      data: result,
    });
  }

  @Get(':roomId')
  async findAllTasks(@Param('roomId') roomId: string, @Res() res: Response) {
    if (!roomId) {
      throw new BadRequestException('Room not found');
    }

    const result = await this.tasksService.findAllTasks(roomId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Tasks fetched successfully',
      data: result,
    });
  }

  @Post(':taskId/complete')
  async completeTask(
    @Param('taskId') taskId: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const currentUser = req?.user?.id;

    if (!currentUser) throw new BadRequestException('User not found');

    const result = await this.tasksService.completeTask(taskId, currentUser);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Task completed successfully',
      data: result,
    });
  }

  @Delete(':taskId')
  @Roles(UserRole.ADMIN, UserRole.MODERATOR, UserRole.SUPER_ADMIN)
  async deleteTask(
    @Param('taskId') taskId: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const currentUser = req?.user?.id;

    if (!currentUser) throw new BadRequestException('User not found');

    const result = await this.tasksService.deleteTask(taskId, currentUser);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Task deleted successfully',
      data: result,
    });
  }

  @Delete(':taskId/remove')
  async removeCompletedTask(
    @Param('taskId') taskId: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const currentUser = req?.user?.id;

    if (!currentUser) throw new BadRequestException('User not found');

    const result = await this.tasksService.removeCompletedTask(
      taskId,
      currentUser,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Task completion removed successfully',
      data: result,
    });
  }
}
