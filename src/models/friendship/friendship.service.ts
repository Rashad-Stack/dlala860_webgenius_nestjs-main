import { BadRequestException, Injectable } from '@nestjs/common';
import { FriendshipStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { NotificationService } from '../notification/notification.service.js';
import { CreateFriendshipDto } from './dto/create-friendship.dto.js';

@Injectable()
export class FriendshipService {
  constructor(
    private readonly prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  async create(createFriendshipDto: CreateFriendshipDto) {
    const requester = await this.prisma.user.findUnique({
      where: {
        id: createFriendshipDto.requesterId,
        accountStatus: 'ACTIVE',
      },
    });

    const addressee = await this.prisma.user.findUnique({
      where: {
        id: createFriendshipDto.addresseeId,
        accountStatus: 'ACTIVE',
      },
    });

    if (!requester || !addressee) {
      throw new BadRequestException('User not found');
    }

    const existingFriendship = await this.prisma.friendship.findFirst({
      where: {
        OR: [
          {
            requesterId: createFriendshipDto.requesterId,
            addresseeId: createFriendshipDto.addresseeId,
          },
          {
            requesterId: createFriendshipDto.addresseeId,
            addresseeId: createFriendshipDto.requesterId,
          },
        ],
      },
    });

    if (existingFriendship) {
      throw new BadRequestException('Friendship already exists');
    }

    const friendship = await this.prisma.friendship.create({
      data: {
        requesterId: createFriendshipDto.requesterId,
        addresseeId: createFriendshipDto.addresseeId,
        status: 'PENDING',
        requestedAt: new Date(),
      },
      select: {
        id: true,
        status: true,
        requestedAt: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    await this.notificationService.sendNotification(
      friendship.addressee.id,
      'FOLLOW_REQUEST',
      '👋 New Follow Request',
      `${friendship.requester.name} sent you a friend request`,
      {
        entityType: 'Friendship',
        entityId: friendship.id,
        data: {
          requester: {
            id: friendship.requester.id,
            email: friendship.requester.email,
            username: friendship.requester.username,
            name: friendship.requester.name,
            avatarUrl: friendship.requester.avatarUrl,
          },
        },
      },
    );

    return friendship;
  }

  async acceptFriendship(friendshipId: string, currentUserId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: {
        id: friendshipId,
        status: FriendshipStatus.PENDING,
      },
    });

    if (!friendship) {
      throw new BadRequestException('Friendship not found');
    }

    if (friendship.addresseeId !== currentUserId) {
      throw new BadRequestException(
        'You are not the addressee of this friendship',
      );
    }

    const result = await this.prisma.friendship.update({
      where: {
        id: friendship.id,
      },
      data: {
        status: 'ACCEPTED',
        respondedAt: new Date(),
      },
      select: {
        id: true,
        status: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    await this.notificationService.sendNotification(
      result.requester.id,
      'FOLLOW_REQUEST',
      '👋 Follow Request Accepted',
      `${result.addressee.name} accepted your friend request`,
      {
        entityType: 'Friendship',
        entityId: result.id,
        data: {
          addressee: {
            id: result.addressee.id,
            email: result.addressee.email,
            username: result.addressee.username,
            name: result.addressee.name,
            avatarUrl: result.addressee.avatarUrl,
          },
        },
      },
    );

    return result;
  }

  async rejectFriendship(friendshipId: string, currentUserId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: {
        id: friendshipId,
        status: FriendshipStatus.PENDING,
      },
    });

    if (!friendship) {
      throw new BadRequestException('Friendship not found');
    }

    if (friendship.addresseeId !== currentUserId) {
      throw new BadRequestException(
        'You are not the addressee of this friendship',
      );
    }

    const result = await this.prisma.friendship.update({
      where: {
        id: friendship.id,
      },
      data: {
        status: FriendshipStatus.DECLINED,
        respondedAt: new Date(),
      },
      select: {
        id: true,
        status: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    return result;
  }

  async myFriends(currentUserId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [
          {
            requesterId: currentUserId,
            status: FriendshipStatus.ACCEPTED,
          },
          {
            addresseeId: currentUserId,
            status: FriendshipStatus.ACCEPTED,
          },
        ],
      },
      select: {
        id: true,
        status: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    const result = friendships.map((friendship) => {
      if (friendship.requester.id === currentUserId) {
        return {
          id: friendship.id,
          status: friendship.status,
          friend: friendship.addressee,
        };
      } else {
        return {
          id: friendship.id,
          status: friendship.status,
          friend: friendship.requester,
        };
      }
    });

    return result;
  }

  async getPendingFriendshipsReceived(currentUserId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        addresseeId: currentUserId,
        status: FriendshipStatus.PENDING,
      },
      orderBy: {
        requestedAt: 'desc',
      },
      select: {
        id: true,
        status: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    return friendships;
  }

  async getPendingFriendshipsSent(currentUserId: string) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        requesterId: currentUserId,
        status: FriendshipStatus.PENDING,
      },
      orderBy: {
        requestedAt: 'desc',
      },
      select: {
        id: true,
        status: true,
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    return friendships;
  }

  async cancelFriendship(friendshipId: string, currentUserId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: {
        id: friendshipId,
        status: FriendshipStatus.PENDING,
      },
    });

    if (!friendship) {
      throw new BadRequestException('Friendship not found');
    }

    if (friendship.requesterId !== currentUserId) {
      throw new BadRequestException(
        'You are not the requester or addressee of this friendship',
      );
    }

    const result = await this.prisma.friendship.delete({
      where: {
        id: friendship.id,
      },
      select: {
        id: true,
        status: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    return result;
  }

  async unfriend(friendshipId: string, currentUserId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: {
        id: friendshipId,
        status: FriendshipStatus.ACCEPTED,
      },
    });

    if (!friendship) {
      throw new BadRequestException('Friendship not found');
    }

    if (
      friendship.requesterId !== currentUserId &&
      friendship.addresseeId !== currentUserId
    ) {
      throw new BadRequestException(
        'You are not the requester or addressee of this friendship',
      );
    }

    const result = await this.prisma.friendship.delete({
      where: {
        id: friendship.id,
      },
      select: {
        id: true,
        status: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    return result;
  }

  async blockFriendship(friendshipId: string, currentUserId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: {
        id: friendshipId,
      },
    });

    if (!friendship) {
      throw new BadRequestException('Friendship not found');
    }

    if (
      friendship.addresseeId !== currentUserId &&
      friendship.requesterId !== currentUserId
    ) {
      throw new BadRequestException(
        'You are not the addressee of this friendship',
      );
    }

    const blockTx = await this.prisma.$transaction(async (tx) => {
      const result = await tx.friendship.update({
        where: {
          id: friendship.id,
        },
        data: {
          status: FriendshipStatus.BLOCKED,
        },
        select: {
          id: true,
          status: true,
          requester: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
          addressee: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      });

      const blockedUser =
        result.addressee.id === currentUserId
          ? result.requester.id
          : result.addressee.id;

      const block = await this.prisma.userBlock.create({
        data: {
          blockerId: currentUserId,
          blockedUserId: blockedUser,
        },
        select: {
          id: true,
          blocker: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
          blockedUser: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      });

      return block;
    });

    return blockTx;
  }

  async unblockFriendship(friendshipId: string, currentUserId: string) {
    const friendship = await this.prisma.friendship.findUnique({
      where: {
        id: friendshipId,
        status: FriendshipStatus.BLOCKED,
      },
    });

    if (!friendship) {
      throw new BadRequestException('Friendship not found');
    }

    if (
      friendship.addresseeId !== currentUserId &&
      friendship.requesterId !== currentUserId
    ) {
      throw new BadRequestException(
        'You are not the addressee of this friendship',
      );
    }

    const unblockTx = await this.prisma.$transaction(async (tx) => {
      const result = await tx.friendship.update({
        where: {
          id: friendship.id,
        },
        data: {
          status: FriendshipStatus.ACCEPTED,
        },
        select: {
          id: true,
          status: true,
          requester: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
          addressee: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      });

      const unblockedUser =
        result.addressee.id === currentUserId
          ? result.requester.id
          : result.addressee.id;

      const unblock = await this.prisma.userBlock.delete({
        where: {
          blockerId_blockedUserId: {
            blockerId: currentUserId,
            blockedUserId: unblockedUser,
          },
        },
        select: {
          id: true,
          blocker: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
          blockedUser: {
            select: {
              id: true,
              email: true,
              username: true,
              name: true,
              avatarUrl: true,
            },
          },
        },
      });

      return unblock;
    });

    return unblockTx;
  }

  async activeFriends(userId: string, activeUserIds: string[]) {
    const friendships = await this.prisma.friendship.findMany({
      where: {
        OR: [
          {
            requesterId: userId,
            addresseeId: {
              in: activeUserIds,
            },
            status: FriendshipStatus.ACCEPTED,
          },
          {
            addresseeId: userId,
            requesterId: {
              in: activeUserIds,
            },
            status: FriendshipStatus.ACCEPTED,
          },
        ],
      },
      select: {
        id: true,
        status: true,
        requester: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
        addressee: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });

    const result = friendships.map((friendship) => {
      if (friendship.requester.id === userId) {
        return {
          id: friendship.id,
          status: friendship.status,
          friend: friendship.addressee,
        };
      } else {
        return {
          id: friendship.id,
          status: friendship.status,
          friend: friendship.requester,
        };
      }
    });

    return result;
  }
}
