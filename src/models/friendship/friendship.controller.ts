import {
  Controller,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  Res,
  HttpStatus,
  Req,
  Get,
  UnauthorizedException,
} from '@nestjs/common';
import { FriendshipService } from './friendship.service.js';
import { CreateFriendshipDto } from './dto/create-friendship.dto.js';
// import { UpdateFriendshipDto } from './dto/update-friendship.dto.js';
import { RolesGuard } from '../auth/auth.guard.js';
import { type Request, type Response } from 'express';
import { Roles } from '../../decorators/roles.decorator.js';
import { UserRole } from '@prisma/client';

@Controller('friendship')
@UseGuards(RolesGuard)
export class FriendshipController {
  constructor(private readonly friendshipService: FriendshipService) {}

  @Post('/request')
  @Roles(UserRole.USER, UserRole.MODERATOR, UserRole.ADMIN)
  async create(
    @Body() createFriendship: { addresseeId: string },
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const userId = req?.user?.id as string;
    if (!userId) throw new UnauthorizedException('User not found');

    const createFriendshipDto: CreateFriendshipDto = {
      requesterId: userId,
      addresseeId: createFriendship.addresseeId,
    };

    const result = await this.friendshipService.create(createFriendshipDto);

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'Friendship request sent successfully',
      data: result,
    });
  }

  @Post('/accept')
  async accept(
    @Body() payload: { friendshipId: string },
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const result = await this.friendshipService.acceptFriendship(
      payload.friendshipId,
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship accepted successfully',
      data: result,
    });
  }

  @Post('/reject')
  async reject(
    @Body() payload: { friendshipId: string },
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const result = await this.friendshipService.rejectFriendship(
      payload.friendshipId,
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship rejected successfully',
      data: result,
    });
  }

  @Post('/:id/block')
  blockFriendship(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = this.friendshipService.blockFriendship(
      id,
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship blocked successfully',
      data: result,
    });
  }

  @Post('/:id/unblock')
  unblockFriendship(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = this.friendshipService.unblockFriendship(
      id,
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship unblocked successfully',
      data: result,
    });
  }

  @Get('/my-friends')
  async findAll(@Res() res: Response, @Req() req: Request) {
    const result = await this.friendshipService.myFriends(
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendships fetched successfully',
      data: result,
    });
  }

  @Get('/requests/received')
  async requestsReceived(@Res() res: Response, @Req() req: Request) {
    const result = await this.friendshipService.getPendingFriendshipsReceived(
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship requests received successfully',
      data: result,
    });
  }

  @Get('/requests/sent')
  async requestsSent(@Res() res: Response, @Req() req: Request) {
    const result = await this.friendshipService.getPendingFriendshipsSent(
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship requests sent successfully',
      data: result,
    });
  }

  @Delete('/:id/unfriend')
  async unfriend(
    @Param('id') id: string,
    @Res() res: Response,
    @Req() req: Request,
  ) {
    const result = await this.friendshipService.unfriend(
      id,
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship unfriended successfully',
      data: result,
    });
  }

  @Delete('/:id/cancel')
  cancelFriendship(
    @Param('id') id: string,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const result = this.friendshipService.cancelFriendship(
      id,
      req?.user?.id as string,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Friendship canceled successfully',
      data: result,
    });
  }
}
