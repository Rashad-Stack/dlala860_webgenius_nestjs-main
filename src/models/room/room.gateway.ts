import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Logger, NotFoundException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import type { Cache } from 'cache-manager';
import { Server, Socket } from 'socket.io';
import { CreateMessageDto } from './dto/create-message.dto.js';
import { RoomService } from './room.service.js';

@WebSocketGateway({
  namespace: '/api/v1/room',
  cors: {
    origin: '*',
  },
})
export class RoomGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private connectedUsers = new Map<
    string,
    { userId: string; roomId: string }
  >();
  private readonly logger = new Logger(RoomGateway.name);

  constructor(
    private readonly roomService: RoomService,
    private readonly jwtService: JwtService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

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

      // Get roomId from query params
      const roomId = client.handshake.query.roomId as string;
      if (!roomId) {
        throw new NotFoundException(
          'Room ID is required in query params to join room',
        );
      }

      // Check conversation access, handle if service throws "Chat not found"
      let conversation;
      try {
        conversation = await this.roomService.findOne(roomId);
      } catch (error) {
        if (error.message === 'Chat not found') {
          conversation = null;
        } else {
          throw error;
        }
      }
      if (!conversation) {
        throw new NotFoundException('Conversation not found or unauthorized');
      }

      // Join the room
      await client.join(roomId);
      this.logger.log(`User ${userId} joined room ${roomId}`);

      // Store connection
      this.connectedUsers.set(client.id, { userId, roomId });
      this.logger.log(`User ${userId} connected successfully`);

      // Notify all users in the chat, including self
      this.server.to(roomId).emit('userJoined', { userId });

      // Emit to client that joined
      client.emit('joinedChat', { roomId });
    } catch (error) {
      this.logger.error('Authentication or join error:', error.message);
      client.emit('error', { message: error.message });
      client.disconnect(true);
    }
  }

  handleDisconnect(client: Socket) {
    const connection = this.connectedUsers.get(client.id);

    if (connection) {
      const { userId, roomId } = connection;
      this.connectedUsers.delete(client.id);
      this.logger.log(`User ${userId} disconnected`);

      // Notify all users in the chat, including self (if still connected, but since disconnecting, maybe not)
      this.server.to(roomId).emit('userLeft', { userId });
    }
  }

  @SubscribeMessage('leaveChat')
  async leaveChat(
    @MessageBody() data: { roomId: string },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.user?.userId;
      const connection = this.connectedUsers.get(client.id);

      if (!connection || connection.roomId !== data.roomId) {
        return { success: false, error: 'Not in this chat' };
      }

      await client.leave(data.roomId);
      this.logger.log(`User ${userId} left chat ${data.roomId}`);

      // Update stored connection (remove roomId)
      this.connectedUsers.set(client.id, { ...connection, roomId: '' });

      // Notify others in the chat
      client.to(data.roomId).emit('userLeft', { userId });

      client.emit('leftChat', { roomId: data.roomId });

      // Return ack
      return { success: true };
    } catch (error) {
      this.logger.error('Error leaving chat:', error.message);
      client.emit('error', { message: 'Failed to leave chat' });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('createMessage')
  async create(
    @MessageBody() createMessageDto: CreateMessageDto,
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.user?.userId;

      const message = await this.roomService.sentMessage(
        userId,
        createMessageDto.roomId,
        createMessageDto,
      );

      // Emit to all users in the chat room
      this.server.to(createMessageDto.roomId).emit('newMessage', message);

      // Return ack
      return { success: true };
    } catch (error) {
      console.error('🚀 ~ createMessage ~ error:', error);
      this.logger.error('Error creating message:', error.message);
      client.emit('error', { message: 'Failed to send message' });
      return { success: false, error: error.message };
    }
  }

  @SubscribeMessage('typing')
  typing(
    @MessageBody() data: { roomId: string; isTyping: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    try {
      const userId = client.data.user?.sub;

      // Broadcast to other users in the chat room
      client.to(data.roomId).emit('typing', {
        userId,
        isTyping: data.isTyping,
      });
    } catch (error) {
      this.logger.error('Error handling typing event:', error.message);
      client.emit('error', { message: 'Failed to process typing event' });
    }
  }

  // All messages in a chat
  // @SubscribeMessage('allMessagesInChat')
  // async allMessagesInChat(
  //   @MessageBody() data: { roomId: string },
  //   @ConnectedSocket() client: Socket,
  // ) {
  //   try {
  //     const userId = client.data.user?.sub;
  //     const messages = await this.messageService.allMessagesInChat(
  //       userId,
  //       data.roomId,
  //     );
  //     client.emit('chatMessages', { roomId: data.roomId, messages });
  //   } catch (error) {
  //     this.logger.error('Error fetching messages:', error.message);
  //     client.emit('error', { message: 'Failed to fetch messages' });
  //   }
  // }
}
