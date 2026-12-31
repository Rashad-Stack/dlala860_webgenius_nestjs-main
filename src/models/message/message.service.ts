import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateChatDto } from './dto/create-chat.dto.js';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { QueryDto } from './dto/query.dto.js';
import { UpdateChatDto } from './dto/update-chat.dto.js';

@Injectable()
export class MessageService {
  private readonly logger = new Logger(MessageService.name);

  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, createChatDto: CreateChatDto) {
    try {
      // Ensure creator is included in participants
      const participantIds = [
        ...new Set([...createChatDto.participantIds, userId]),
      ];

      // Resolve type with default to 'direct' if not provided
      const type = createChatDto.type || 'direct';

      // Optional: Add validation for participant counts
      if (type === 'direct' && participantIds.length !== 2) {
        throw new BadRequestException(
          'Direct chats must have exactly 2 participants',
        );
      }
      if (type === 'group' && participantIds.length <= 2) {
        throw new BadRequestException(
          'Group chats must have more than 2 participants',
        );
      }

      const chat = await this.prisma.$transaction(async (prisma) => {
        const participants = await prisma.user.findMany({
          where: {
            id: {
              in: participantIds,
            },
          },
        });

        if (participants.length !== participantIds.length) {
          throw new NotFoundException('Some participants not found');
        }

        // If conversation exists between two users, return that (only for direct)
        if (type === 'direct' && participantIds.length === 2) {
          const existingChat = await prisma.chat.findFirst({
            where: {
              type: 'direct',
              participants: {
                every: {
                  userId: { in: participantIds },
                },
                none: {
                  userId: { notIn: participantIds },
                },
              },
            },
            include: {
              participants: {
                include: {
                  user: {
                    select: { id: true, username: true, avatarUrl: true },
                  },
                },
              },
            },
          });

          if (existingChat) {
            return existingChat;
          }
        }

        // Create new chat
        const chat = await prisma.chat.create({
          data: {
            type, // Use the resolved type
            participants: {
              create: participantIds.map((id) => ({ userId: id })),
            },
          },
          include: {
            participants: {
              include: {
                user: {
                  select: { id: true, username: true, avatarUrl: true },
                },
              },
            },
          },
        });

        return chat;
      });

      return {
        message: 'Chat created successfully',
        data: chat,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('Error creating chat:', error.message);
      throw error;
    }
  }

  async findAll(userId: string, query: QueryDto) {
    const {
      page = 1,
      limit = 10,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const skip = (page - 1) * limit;

    const where: Prisma.ChatWhereInput = search
      ? {
          AND: [
            {
              participants: {
                some: { userId },
              },
            },
            {
              participants: {
                some: {
                  user: {
                    OR: [
                      { username: { contains: search, mode: 'insensitive' } },
                      { email: { contains: search, mode: 'insensitive' } },
                      { name: { contains: search, mode: 'insensitive' } },
                    ],
                  },
                },
              },
            },
          ],
        }
      : {
          participants: {
            some: { userId },
          },
        };

    try {
      // Use Prisma's built-in pagination for efficiency
      const [chats, total] = await this.prisma.$transaction([
        this.prisma.chat.findMany({
          where,
          include: {
            participants: {
              include: {
                user: {
                  select: {
                    id: true,
                    username: true,
                    avatarUrl: true,
                    name: true,
                  },
                },
              },
            },
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
              select: {
                id: true,
                content: true,
                createdAt: true,
                senderId: true,
                receiverId: true,
              },
            },
            _count: {
              select: {
                participants: true,
                messages: {
                  where: { reads: { none: { userId } } },
                },
              },
            },
          },
          skip,
          take: limit,
          orderBy: {
            [sortBy]: sortOrder,
          },
        }),
        this.prisma.chat.count({ where }),
      ]);

      // Transform chats to include sender and receiver
      const transformedChats = chats.map((chat) => {
        const sender = chat.participants.find((p) => p.userId === userId)?.user;
        const receiver = chat.participants.find(
          (p) => p.userId !== userId,
        )?.user;
        return {
          ...chat,
          sender,
          receiver,
        };
      });

      return {
        message: 'Chats retrieved successfully',
        meta: {
          total: total,
          page,
          limit,
          pages: Math.ceil(total / limit),
        },
        data: transformedChats,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('Error retrieving chats:', error.message);
      throw error;
    }
  }

  async findOne(userId: string, id: string) {
    try {
      const chat = await this.prisma.chat.findFirst({
        where: {
          id,
          participants: {
            some: { userId },
          },
        },
        include: {
          participants: {
            include: {
              user: {
                select: { id: true, username: true, avatarUrl: true },
              },
            },
          },
        },
      });

      if (!chat) throw new NotFoundException('Chat not found');

      // Transform to include sender and receiver
      const sender = chat.participants.find((p) => p.userId === userId)?.user;
      const receiver = chat.participants.find((p) => p.userId !== userId)?.user;

      return {
        message: 'Chat retrieved successfully',
        data: {
          ...chat,
          sender,
          receiver,
        },
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('Error creating chat:', error.message);
      throw error;
    }
  }

  async update(userId: string, id: string, updateChatDto: UpdateChatDto) {
    try {
      const updateData = { ...updateChatDto };

      const updatedChat = await this.prisma.chat.update({
        where: {
          id,
          participants: {
            some: { userId },
          },
        },
        data: {
          ...updateData,
        },
        include: {
          participants: {
            include: {
              user: {
                select: { id: true, username: true, avatarUrl: true },
              },
            },
          },
        },
      });

      return {
        message: 'Chat updated successfully',
        data: updatedChat,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('Error updating chat:', error.message);
      throw error;
    }
  }

  async remove(userId: string, id: string) {
    try {
      const deletedChat = await this.prisma.chat.delete({
        where: {
          id,
          participants: {
            some: { userId },
          },
        },
      });

      return {
        message: 'Chat deleted successfully',
        data: deletedChat,
      };
    } catch (err: unknown) {
      const error = err instanceof Error ? err : new Error(String(err));
      this.logger.error('Error deleting chat:', error.message);
      throw error;
    }
  }

  async sentMessage(
    userId: string,
    conversationId: string,
    createMessageDto: CreateMessageDto,
  ) {
    try {
      const messages = await this.prisma.$transaction(async (prisma) => {
        // Check if user is a participant in the chat
        const participant = await prisma.chatParticipant.findFirst({
          where: { chatId: conversationId, userId },
        });
        if (!participant) {
          return new ForbiddenException(
            'You are not a participant in this chat',
          );
        }

        const chat = await prisma.chat.findUnique({
          where: { id: conversationId },
          include: {
            participants: true,
          },
        });

        if (!chat) {
          return new NotFoundException('Chat not found');
        }

        const receiver = chat.participants.find((p) => p.userId !== userId);

        if (!receiver) {
          return new NotFoundException('Receiver not found in this chat');
        }

        // Create the message
        const message = await prisma.message.create({
          data: {
            content: createMessageDto.content,
            chatId: conversationId,
            senderId: userId,
            receiverId: receiver.userId,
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

  async allMessagesInChat(userId: string, chatId: string, query: QueryDto) {
    const page = parseInt(String(query.page)) || 1;
    const limit = parseInt(String(query.limit)) || 10;
    const sortBy = query.sortBy || 'createdAt';
    const sortOrder = query.sortOrder || 'desc';

    const skip = (page - 1) * limit;
    try {
      // Verify user is a participant in the chat
      const participant = await this.prisma.chatParticipant.findFirst({
        where: { chatId, userId },
      });
      if (!participant) {
        throw new ForbiddenException('You are not a participant in this chat');
      }

      const [messages, total] = await this.prisma.$transaction(
        async (prisma) => {
          // Find messages to mark as read (do this first)
          const messagesToMark = await prisma.message.findMany({
            where: {
              chatId,
              receiverId: userId,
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
              chatId,
            })),
          });

          // Now fetch messages (after marking, so reads are updated)
          const messages = await prisma.message.findMany({
            where: { chatId },
            select: {
              id: true,
              content: true,
              createdAt: true,
              senderId: true,
              receiverId: true,
              chatId: true,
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

          const total = await prisma.message.count({ where: { chatId } });

          return [messages, total];
        },
      );

      // Transform messages to include per-user isRead
      const transformedMessages = messages.map((message) => ({
        ...message,
        isRead:
          message.senderId === userId ||
          message.reads.some((r) => r.userId === message.receiverId), // True if sender (caller sent it) or receiver has read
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
}
