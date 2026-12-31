import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
  UsePipes,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { type Request, type Response } from 'express';
import { ZodValidationPipe } from 'nestjs-zod';
import {
  ParsedQuery,
  QueryBuilder,
} from '../../decorators/query-builder.decorator.js';
import { Roles } from '../../decorators/roles.decorator.js';
import { RolesGuard } from '../auth/auth.guard.js';
import { CreateRoomDto } from './dto/create-room.dto.js';
import { QueryDto } from './dto/query.dto.js';
import { StudySessionDto } from './dto/study-session.dto.js';
import { UpdateRoomDto } from './dto/update-room.dto.js';
import { RoomService } from './room.service.js';

@Controller('room')
@UseGuards(RolesGuard)
export class RoomController {
  constructor(private readonly roomService: RoomService) {}

  @Post()
  @Roles(UserRole.MODERATOR, UserRole.ADMIN, UserRole.SUPER_ADMIN)
  @UsePipes(ZodValidationPipe)
  async create(
    @Body() createRoomDto: CreateRoomDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const user = req?.user;
    if (!user) throw new UnauthorizedException('User not found');

    const createdRoom = await this.roomService.create(createRoomDto, user.id);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Room created successfully',
      data: createdRoom,
    });
  }

  @Get()
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async findAll(
    @QueryBuilder({
      searchFields: ['name', 'topic', 'description'],
      enumFields: ['privacy', 'roomType'],
      booleanFields: ['isFeatured', 'isDeleted'],
      defaultSort: { field: 'createdAt', order: 'desc' },
      defaultLimit: 10,
      maxLimit: 100,
      include: {
        creator: true,
        memberships: true,
      },
    })
    parsedQuery: ParsedQuery & { page: number; limit: number },
    @Res() res: Response,
  ) {
    const rooms = await this.roomService.findAll(parsedQuery);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Rooms fetched successfully',
      meta: rooms.meta,
      data: rooms.data,
    });
  }

  @Get('my-rooms')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async getMyRooms(@Req() req: Request, @Res() res: Response) {
    const user = req?.user;
    if (!user) throw new UnauthorizedException('User not found');

    const rooms = await this.roomService.myRooms(user?.id);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'My rooms fetched successfully',
      data: rooms,
    });
  }

  @Get(':id')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const room = await this.roomService.findOne(id);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Room fetched successfully',
      data: room,
    });
  }

  @Patch(':id')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  @UsePipes(ZodValidationPipe)
  async update(
    @Param('id') id: string,
    @Body() updateRoomDto: UpdateRoomDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const updatedRoom = await this.roomService.update(
      id,
      req?.user?.id as string,
      updateRoomDto,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Room updated successfully',
      data: updatedRoom,
    });
  }

  @Delete(':id')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async remove(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const removedRoom = await this.roomService.remove(
      id,
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Room removed successfully',
      data: removedRoom,
    });
  }

  @Get(':id/messages')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  getMessages(
    @Param('id') roomId: string,
    @Req() req: Request,
    @Query() query: QueryDto,
  ) {
    const userId = req?.user?.id as string;
    return this.roomService.allMessagesInChat(userId, roomId, query);
  }

  @Post('membership/:roomId')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async joinRoom(
    @Param('roomId') roomId: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const user = req?.user;
    if (!user) throw new UnauthorizedException('User not found');

    const rooms = await this.roomService.joinRoom(roomId, user?.id);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Joined room successfully',
      data: rooms,
    });
  }

  @Delete('membership/:roomId')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  @UsePipes(ZodValidationPipe)
  async leaveRoom(
    @Param('roomId') roomId: string,
    @Body() payload: StudySessionDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const user = req?.user;
    if (!user) throw new UnauthorizedException('User not found');

    const rooms = await this.roomService.leftRoom(roomId, user?.id, payload);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Left room successfully',
      data: rooms,
    });
  }
}
