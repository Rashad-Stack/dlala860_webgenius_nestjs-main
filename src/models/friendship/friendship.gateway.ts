import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Logger } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Cache } from 'cache-manager';
import { Server, Socket } from 'socket.io';
import { FriendshipService } from '../../models/friendship/friendship.service.js';
import { UserService } from '../../models/user/user.service.js';

// Add this import

// At the top of your gateway file, add this type definition
type SocketUser = {
  id: string;
};

@WebSocketGateway({
  namespace: '/api/v1/active-friends',
  cors: {
    origin: '*',
  },
})
export class FriendshipGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<
    string,
    { userId: string; socketId: string }
  >();
  private activeUsers = new Map<string, SocketUser>();
  private userToSocket = new Map<string, string>(); // userId -> socketId

  private readonly logger = new Logger(FriendshipGateway.name);

  constructor(
    private readonly jwtService: JwtService,
    private readonly friendshipService: FriendshipService,
    private readonly usersService: UserService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache, // Add this injection
  ) {}

  // Handle client connection (authenticate user via JWT if needed)
  async handleConnection(client: Socket) {
    try {
      // Extract token
      const token =
        client.handshake.headers.authorization?.replace('Bearer ', '') ||
        (client.handshake.query.token as string) ||
        (client.handshake.auth?.token as string);

      if (!token) {
        this.logger.error('No token provided');
        client.disconnect(true);
        return;
      }

      // Check if token is blacklisted
      const blacklistKey = `blacklist:token:${token}`;
      const blacklisted = await this.cacheManager.get<boolean>(blacklistKey);
      if (blacklisted) {
        this.logger.error('Token has been revoked');
        client.disconnect(true);
        return;
      }

      // Verify token
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET,
      });

      // Attach user to client
      client.data.user = payload;
      const userId = payload.userId as string;

      this.logger.log(`User ${userId} attempting to connect`);

      // Fetch full user from database
      const userResponse = await this.usersService.findOne(userId);

      if (!userResponse) {
        this.logger.error('User not found');
        client.disconnect(true);
        return;
      }

      // Extract only the fields needed for socket communication (no passwordHash, no relations)
      const user: SocketUser = {
        id: userResponse.id,
      };

      // Store connection with socketId
      this.connectedUsers.set(client.id, { userId, socketId: client.id });

      // Add to active users map FIRST before querying friends
      this.activeUsers.set(userId, user);
      this.userToSocket.set(userId, client.id);

      this.logger.log(
        `User ${userId} connected successfully with socket ${client.id}`,
      );

      const activeIds =
        (await this.cacheManager.get<string[]>('activeUsers')) || [];

      this.logger.log(
        `Current activeIds in cache: ${JSON.stringify(activeIds)}`,
      );

      if (!activeIds.includes(userId)) {
        activeIds.push(userId);
        // Set TTL to 24 hours (86400000 milliseconds) to persist active users
        await this.cacheManager.set('activeUsers', activeIds, 86400000);
      }

      this.logger.log(`Updated activeIds: ${JSON.stringify(activeIds)}`);

      // Get friends who are currently active (excluding the current user from the list)
      const activeIdsWithoutSelf = activeIds.filter((id) => id !== userId);
      this.logger.log(
        `ActiveIds without self: ${JSON.stringify(activeIdsWithoutSelf)}`,
      );

      const friends = await this.friendshipService.activeFriends(
        userId,
        activeIdsWithoutSelf,
      );

      this.logger.log(`Active friends found: ${JSON.stringify(friends)}`);

      // Notify user they're online
      client.emit('connected', { userId, socketId: client.id });
      client.emit('activeUsers', friends);

      // Notify only the user's friends that they are now online
      for (const friend of friends) {
        const friendSocketId = this.userToSocket.get(friend.friend.id);
        this.logger.log(
          `Notifying friend ${friend.friend.id} with socket ${friendSocketId}`,
        );
        if (friendSocketId) {
          this.server.to(friendSocketId).emit('userOnline', {
            id: userId,
            email: userResponse.email,
            username: userResponse.username,
            name: userResponse.name,
            avatarUrl: userResponse.avatarUrl,
          });
        }
      }
    } catch (error) {
      this.logger.error('Authentication or join error:', error.message);
      client.emit('error', { message: error.message });
      client.disconnect(true);
    }
  }

  // Handle client disconnection
  async handleDisconnect(client: Socket) {
    const connection = this.connectedUsers.get(client.id);

    if (connection) {
      const { userId } = connection;
      this.connectedUsers.delete(client.id);
      this.logger.log(`User ${userId} disconnected`);

      // Get all active user ids from cache
      const activeIds =
        (await this.cacheManager.get<string[]>('activeUsers')) || [];

      // Get the user's active friends before removing them from cache
      const friends = await this.friendshipService.activeFriends(
        userId,
        activeIds,
      );

      // Filter out the current user
      const remaining = activeIds.filter((id) => id !== userId);

      // Set the remaining users back to cache with 24 hour TTL
      await this.cacheManager.set('activeUsers', remaining, 86400000);

      // Remove from activeUsers map and userToSocket map
      this.activeUsers.delete(userId);
      this.userToSocket.delete(userId);

      // Notify only the user's friends that they are now offline
      for (const friend of friends) {
        const friendSocketId = this.userToSocket.get(friend.friend.id);
        if (friendSocketId) {
          this.server.to(friendSocketId).emit('userOffline', { id: userId });
        }
      }
    }
  }
}
