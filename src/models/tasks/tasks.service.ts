import { BadRequestException, Injectable } from '@nestjs/common';
import { Task, TaskCompletion } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateTaskDto } from './dto/create-task.dto.js';
import { AchievementsService } from '../achievements/achievements.service.js';

@Injectable()
export class TasksService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly achievementsService: AchievementsService,
  ) {}

  async createTask(roomId: string, userId: string, payload: CreateTaskDto[]) {
    const room = await this.prisma.room.findUnique({
      where: {
        id: roomId,
      },
      select: {
        id: true,
        creatorId: true,
      },
    });

    if (!room) {
      throw new BadRequestException('Room not found');
    }

    if (room.creatorId !== userId) {
      throw new BadRequestException('You are not the creator of this goal');
    }

    const createdTasks: Task[] = [];

    for (const task of payload) {
      const createdTask = await this.prisma.task.create({
        data: {
          ...task,
          roomId: room.id,
        },
      });
      createdTasks.push(createdTask);
    }

    return createdTasks;
  }

  async deleteTask(taskId: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
      include: {
        room: true,
      },
    });

    if (!task) {
      throw new BadRequestException('Task not found');
    }

    if (task && task.room && task.room.creatorId !== userId) {
      throw new BadRequestException('You are not the creator of this task');
    }

    const result = await this.prisma.task.delete({
      where: {
        id: taskId,
      },
    });

    return result;
  }

  async findAllTasks(roomId: string) {
    const tasks = await this.prisma.task.findMany({
      where: {
        roomId,
      },
      include: {
        completions: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return tasks;
  }

  async completeTask(taskId: string, userId: string): Promise<TaskCompletion> {
    const task = await this.prisma.task.findUnique({
      where: {
        id: taskId,
      },
      include: {
        completions: true,
        room: true,
      },
    });

    if (!task) {
      throw new BadRequestException('Task not found');
    }

    const user = await this.prisma.user.findUnique({
      where: {
        id: userId,
        accountStatus: 'ACTIVE',
      },
    });

    if (!user) {
      throw new BadRequestException('User not valid');
    }

    let studySessionId: string | undefined;
    const result = await this.prisma.$transaction(async (tx) => {
      const studySession = await tx.studySession.findUnique({
        where: {
          roomId_startedById: {
            roomId: task.roomId,
            startedById: user.id,
          },
        },
      });

      if (studySession) {
        studySessionId = studySession.id;
      } else {
        studySessionId = (
          await tx.studySession.create({
            data: {
              roomId: task.roomId,
              startedById: user.id,
            },
          })
        ).id;
      }

      const taskCompletion = await tx.taskCompletion.create({
        data: {
          taskId: task.id,
          userId: user.id,
          studySessionId: studySessionId,
        },
      });

      return taskCompletion;
    });

    // Check achievements after task completion
    await this.achievementsService.checkAndAwardAchievements(userId);

    return result;
  }

  async removeCompletedTask(taskId: string, userId: string) {
    const taskCompletion = await this.prisma.taskCompletion.findUnique({
      where: {
        taskId_userId: {
          taskId,
          userId,
        },
      },
      select: {
        id: true,
        userId: true,
        studySessionId: true,
      },
    });

    if (!taskCompletion) {
      throw new BadRequestException('Task completion not found');
    }

    if (taskCompletion.userId !== userId) {
      throw new BadRequestException(
        'You are not authorized to remove this task completion',
      );
    }

    const result = await this.prisma.taskCompletion.delete({
      where: {
        id: taskCompletion.id,
      },
    });

    return result;
  }
}
