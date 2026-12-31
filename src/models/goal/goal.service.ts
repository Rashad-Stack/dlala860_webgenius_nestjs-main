import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateGoalDto } from './dto/create-goal.dto.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { AchievementsService } from '../achievements/achievements.service.js';

@Injectable()
export class GoalService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly achievementsService: AchievementsService,
  ) {}

  async create(createGoalDto: CreateGoalDto, userId: string) {
    const room = await this.prisma.room.findUnique({
      where: {
        id: createGoalDto.roomId,
      },
      select: {
        creatorId: true,
      },
    });

    if (room?.creatorId !== userId) {
      throw new BadRequestException('You are not the creator of this room');
    }

    const createdGoal = await this.prisma.goal.create({
      data: {
        ...createGoalDto,
        creatorId: userId,
      },
      include: {
        room: {
          select: {
            name: true,
            privacy: true,
            createdAt: true,
            roomType: true,
            capacity: true,
            creator: {
              select: {
                email: true,
                username: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return createdGoal;
  }

  async findAll(roomId: string) {
    const goals = await this.prisma.goal.findMany({
      where: {
        roomId,
      },
      include: {
        room: {
          select: {
            id: true,
            name: true,
            privacy: true,
            createdAt: true,
            roomType: true,
            capacity: true,
            creator: {
              select: {
                id: true,
                email: true,
                username: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return goals;
  }

  async completeGoal(goalId: string, userId: string) {
    const goalProgress = await this.prisma.goalProgress.update({
      where: {
        goalId_userId: {
          goalId,
          userId,
        },
      },
      data: {
        status: 'COMPLETED',
        lastUpdatedAt: new Date(),
      },
    });

    // Check achievements after goal completion
    await this.achievementsService.checkAndAwardAchievements(userId);

    return goalProgress;
  }
}
