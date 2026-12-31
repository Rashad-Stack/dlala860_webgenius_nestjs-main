import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import {
  executeQuery,
  ParsedQuery,
} from '../../decorators/query-builder.decorator.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { QueryDto } from './dto/query.dto.js';
import { StudySessionDto } from './dto/study-session.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { AchievementsService } from '../achievements/achievements.service.js';

@Injectable()
export class RoomService {
  private readonly logger = new Logger(RoomService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly achievementsService: AchievementsService,
  ) {}

  async create(createRoomDto: CreateRoomDto, creatorId: string) {
    if (!creatorId) {
      throw new BadRequestException('User not found');
    }

    const data = {
      ...createRoomDto,
      creatorId,
    };

    const result = await this.prisma.$transaction(async (tx) => {
      const room = await tx.room.create({
        data,
        include: {
          creator: {
            select: {
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      });
      return room;
    });

    return result;
  }

  async findAll(parsedQuery: ParsedQuery & { page: number; limit: number }) {
    const defaultUserSelect = {
      email: true,
      username: true,
      name: true,
      avatarUrl: true,
    };

    // Always use select to control the exact structure
    const baseSelect = {
      id: true,
      creatorId: true,
      name: true,
      topic: true,
      description: true,
      privacy: true,
      roomType: true,
      capacity: true,
      accessCode: true,
      thumbnailUrl: true,
      isFeatured: true,
      focusMinutes: true,
      breakMinutes: true,
      metadata: true,
      createdAt: true,
      updatedAt: true,
      deletedAt: true,
    };

    let finalSelect: Record<string, any>;

    // If client requested specific fields
    if (parsedQuery.select && Object.keys(parsedQuery.select).length > 0) {
      finalSelect = { ...parsedQuery.select };

      // Handle creator relation
      if (finalSelect.creator === true) {
        finalSelect.creator = { select: defaultUserSelect };
      }

      // Handle memberships relation
      if (finalSelect.memberships === true) {
        finalSelect.memberships = {
          select: { user: { select: defaultUserSelect } },
        };
      }
    } else {
      // No fields specified - use default structure with limited relations
      finalSelect = {
        ...baseSelect,
        creator: { select: defaultUserSelect },
        memberships: {
          select: { user: { select: defaultUserSelect } },
        },
      };
    }

    return executeQuery(this.prisma.room, {
      ...parsedQuery,
      where: {
        ...parsedQuery.where,
        isDeleted: false,
      },
      select: finalSelect,
      include: undefined,
    });
  }

  async findOne(id: string) {
    const room = await this.prisma.room.findUnique({
      where: { id, isDeleted: false },
      include: {
        creator: {
          select: {
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        memberships: {
          include: {
            user: {
              select: {
                email: true,
                username: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
        goals: true,
        tasks: true,
      },
    });

    if (!room) {
      throw new BadRequestException('Room not found');
    }

    return room;
  }

  async update(id: string, userId: string, updateRoomDto: UpdateRoomDto) {
    const room = await this.prisma.room.findUnique({
      where: { id, isDeleted: false },
    });

    if (!room) {
      throw new BadRequestException('Room not found');
    }

    if (room.creatorId !== userId) {
      throw new BadRequestException('You are not the creator of this room');
    }

    const updatedRoom = await this.prisma.room.update({
      where: { id: room.id },
      data: updateRoomDto,
    });

    return updatedRoom;
  }

  async remove(id: string, userId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id, isDeleted: false },
    });

    if (!room) {
      throw new BadRequestException('Room not found');
    }

    if (room.creatorId !== userId) {
      throw new BadRequestException('You are not the creator of this room');
    }

    const removedRoom = await this.prisma.room.update({
      where: { id: room.id },
      data: { isDeleted: true, deletedAt: new Date() },
    });

    return removedRoom;
  }

  async myRooms(userId: string) {
    const rooms = await this.prisma.room.findMany({
      where: {
        AND: [
          { isDeleted: false },
          {
            OR: [{ creatorId: userId }, { memberships: { some: { userId } } }],
          },
        ],
      },
      include: {
        creator: {
          select: {
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        memberships: {
          include: {
            user: {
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

    return rooms;
  }

  async joinRoom(roomId: string, userId: string) {
    if (!userId) {
      throw new BadRequestException('User not found');
    }

    const room = await this.prisma.room.findUnique({
      where: { id: roomId, isDeleted: false },
      include: {
        memberships: { where: { status: 'ACTIVE' } },
      },
    });

    if (!room) {
      throw new BadRequestException('Room not found');
    }

    if (room.memberships.length >= room.capacity) {
      throw new BadRequestException('Room is full');
    }

    if (room.roomType === 'SOLO_STUDY' && room.creatorId !== userId) {
      throw new BadRequestException(
        'This room is solo study and You are not the creator of this room',
      );
    }

    const existingMembership = await this.prisma.roomMembership.findUnique({
      where: {
        roomId_userId: {
          roomId: room.id,
          userId,
        },
      },
    });

    if (existingMembership?.status === 'ACTIVE') {
      throw new BadRequestException('You are already a member of this room');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      let roomMember;

      if (existingMembership) {
        // Reactivate existing membership
        roomMember = await tx.roomMembership.update({
          where: { id: existingMembership.id },
          data: {
            status: 'ACTIVE',
            joinedAt: new Date(),
            leftAt: null,
          },
        });
      } else {
        // Create new membership
        roomMember = await tx.roomMembership.create({
          data: {
            roomId: room.id,
            userId,
          },
        });
      }

      // Auto-assign all room tasks to user
      const roomTasks = await tx.task.findMany({
        where: { roomId: room.id },
      });

      for (const task of roomTasks) {
        await tx.taskAssignee.upsert({
          where: { taskId_userId: { taskId: task.id, userId } },
          update: {},
          create: { taskId: task.id, userId },
        });
      }

      // existing study session code...
      const existingStudySession = await tx.studySession.findUnique({
        where: {
          roomId_startedById: {
            roomId: room.id,
            startedById: userId,
          },
        },
      });

      let studySession;
      if (!existingStudySession) {
        studySession = await tx.studySession.create({
          data: {
            roomId: room.id,
            startedById: userId,
          },
        });
      } else {
        studySession = existingStudySession;
      }

      return { roomMember, studySession };
    });

    return result;
  }

  async leftRoom(roomId: string, userId: string, payload: StudySessionDto) {
    const { focusMinutes, ...rest } = payload;

    const isRoomMember = await this.prisma.roomMembership.findUnique({
      where: {
        roomId_userId: {
          roomId,
          userId,
        },
      },
    });

    if (!isRoomMember) {
      throw new BadRequestException('You are not a member of this room');
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const removeRoomMember = await tx.roomMembership.update({
        where: {
          roomId_userId: {
            roomId: isRoomMember.roomId,
            userId: isRoomMember.userId,
          },
        },
        data: {
          status: 'LEFT',
          leftAt: new Date(),
        },
      });

      const findStudySession = await tx.studySession.findUnique({
        where: {
          roomId_startedById: {
            roomId: isRoomMember.roomId,
            startedById: isRoomMember.userId,
          },
        },
      });

      if (!findStudySession) {
        throw new BadRequestException('Study session not found');
      }

      const updateStudySession = await tx.studySession.update({
        where: {
          id: findStudySession.id,
        },
        data: {
          focusMinutes: findStudySession.focusMinutes + focusMinutes,
          status: 'COMPLETED',
          endedAt: new Date(),
          ...rest,
        },
      });

      // Check if user completed full focus sessions and update goal progress
      const room = await tx.room.findUnique({
        where: { id: isRoomMember.roomId },
        select: { focusMinutes: true },
      });

      if (!room) {
        throw new BadRequestException('Room not found');
      }

      if (focusMinutes >= room?.focusMinutes) {
        const completedSessions = Math.floor(focusMinutes / room.focusMinutes);

        const activeGoals = await tx.goal.findMany({
          where: {
            roomId: isRoomMember.roomId,
            status: 'ACTIVE',
          },
        });

        if (!activeGoals) {
          throw new BadRequestException('Goals not found');
        }

        for (const goal of activeGoals) {
          const goalProgress = await tx.goalProgress.upsert({
            where: { goalId_userId: { goalId: goal.id, userId } },
            update: {
              completedTasks: { increment: completedSessions },
              lastUpdatedAt: new Date(),
            },
            create: {
              goalId: goal.id,
              userId,
              studySessionId: updateStudySession.id,
              completedTasks: completedSessions,
            },
          });

          // Check if goal is completed
          if (
            goal.targetSessions &&
            goalProgress.completedTasks >= goal.targetSessions
          ) {
            await tx.goalProgress.update({
              where: { id: goalProgress.id },
              data: { status: 'COMPLETED' },
            });
          }
        }
      }

      return { removeRoomMember, updateStudySession };
    });

    // Check achievements after study session completion
    await this.achievementsService.checkAndAwardAchievements(userId);

    return result;
  }

  async sentMessage(
    userId: string,
    roomId: string,
    createMessageDto: CreateMessageDto,
  ) {
    try {
      const messages = await this.prisma.$transaction(async (prisma) => {
        // Check if user is a participant in the chat
        const participant = await prisma.roomMembership.findFirst({
          where: { roomId, userId },
        });
        if (!participant) {
          return new ForbiddenException(
            'You are not a participant in this chat',
          );
        }

        const chat = await prisma.room.findUnique({
          where: { id: roomId },
          include: {
            memberships: true,
          },
        });

        if (!chat) {
          return new NotFoundException('Chat not found');
        }

        // const receiver = chat.memberships.find((p) => p.userId !== userId);

        // if (!receiver) {
        //   return new NotFoundException('Receiver not found in this chat');
        // }

        // Create the message
        const message = await prisma.message.create({
          data: {
            content: createMessageDto.content,
            roomId: roomId,
            senderId: userId,
            files: createMessageDto.files,
          },
          include: {
            sender: {
              select: { id: true, username: true, avatarUrl: true },
            },
          },
        });

        return message;
      });

      return {
        message: 'Message sent successfully',
        data: messages,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('Error sending message:', error.message);
      throw error;
    }
  }

  async allMessagesInChat(userId: string, roomId: string, query: QueryDto) {
    const page = parseInt(String(query.page)) || 1;
    const limit = parseInt(String(query.limit)) || 10;
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';

    const skip = (page - 1) * limit;
    try {
      // Verify user is a participant in the chat
      const participant = await this.prisma.roomMembership.findFirst({
        where: { roomId, userId },
      });
      if (!participant) {
        throw new ForbiddenException('You are not a participant in this room');
      }

      const [messages, total] = await this.prisma.$transaction(
        async (prisma) => {
          // Find messages to mark as read (do this first)
          const messagesToMark = await prisma.message.findMany({
            where: {
              roomId,
              reads: {
                none: { userId },
              },
            },
            select: { id: true },
          });

          // Mark messages as read
          await prisma.messageRead.createMany({
            data: messagesToMark.map((m) => ({
              messageId: m.id,
              userId,
              roomId,
            })),
          });

          // Now fetch messages (after marking, so reads are updated)
          const messages = await prisma.message.findMany({
            where: { roomId },
            select: {
              id: true,
              content: true,
              createdAt: true,
              senderId: true,
              receiverId: true,
              roomId: true,
              sender: {
                select: {
                  id: true,
                  username: true,
                  avatarUrl: true,
                  name: true,
                },
              },
              reads: {
                select: { id: true, userId: true }, // Include userId to check per message
              },
            },
            skip,
            take: limit,
            orderBy: { [sortBy]: sortOrder },
          });

          const total = await prisma.message.count({ where: { roomId } });

          return [messages, total];
        },
      );

      // Transform messages to include per-user isRead
      const transformedMessages = messages.map((message) => ({
        ...message,
        isRead:
          message.senderId === userId ||
          message.reads.some((r) => r.userId === userId), // True if sender (caller sent it) or receiver has read
        reads: undefined, // Remove the reads array from response
      }));

      return {
        message: 'Messages retrieved successfully',
        meta: {
          total: total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
        data: transformedMessages,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('Error retrieving messages:', error.message);
      throw error;
    }
  }

  // async requestForPrivateRoom(roomId: string, userId: string) {
  //   const room = await this.prisma.room.findUnique({
  //     where: { id: roomId, privacy: 'PRIVATE' },
  //   });

  //   if (!room) {
  //     throw new BadRequestException('Room not found');
  //   }

  //   const requestRoom = await this.prisma.requestPrivateRoom.create({
  //     data: {
  //       roomId,
  //       userId,
  //     },
  //   });

  //   return requestRoom;
  // }

  // async acceptRequestForPrivateRoom(requestId: string, userId: string) {
  //   const request = await this.prisma.requestPrivateRoom.findUnique({
  //     where: { id: requestId },
  //     select: {
  //       id: true,
  //       userId: true,
  //       roomId: true,
  //       room: {
  //         select: {
  //           id: true,
  //           creatorId: true,
  //         },
  //       },
  //     },
  //   });

  //   if (!request) {
  //     throw new BadRequestException('Request not found');
  //   }

  //   if (request.room.creatorId !== userId) {
  //     throw new BadRequestException(
  //       'You are not authorized to accept this request',
  //     );
  //   }

  //   const acceptRequest = await this.prisma.$transaction([
  //     this.prisma.roomMembership.create({
  //       data: {
  //         roomId: request.roomId,
  //         userId: request.userId,
  //       },
  //     }),

  //     this.prisma.requestPrivateRoom.delete({
  //       where: { id: request.id },
  //     }),
  //   ]);

  //   return acceptRequest;
  // }
}
