import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { type Request, type Response } from 'express';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UserService } from './user.service.js';
import { RolesGuard } from '../auth/auth.guard.js';
import { Roles } from '../../decorators/roles.decorator.js';
import { UserRole } from '@prisma/client';
import {
  ParsedQuery,
  QueryBuilder,
} from '../../decorators/query-builder.decorator.js';

@Controller('user')
@UseGuards(RolesGuard)
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto, @Res() res: Response) {
    const createdUser = await this.userService.create(createUserDto);

    res.cookie('token', createdUser.token, {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
    });

    res.status(HttpStatus.CREATED).json({
      status: 'success',
      message: 'User created successfully',
      data: createdUser,
    });
  }

  // @Post('confirm/:id')
  // async confirmUser(@Param('id') id: string, @Res() res: Response) {
  //   const confirmedUser = await this.userService.confirmUser(id);

  //   res.status(HttpStatus.OK).json({
  //     status: 'success',
  //     message: 'User confirmed and Stripe customer created successfully',
  //     data: confirmedUser,
  //   });
  // }

  @Get()
  async findAll(
    @QueryBuilder({
      searchFields: ['email', 'username', 'name'],
      enumFields: ['role', 'accountStatus'],
      defaultSort: { field: 'createdAt', order: 'desc' },
      defaultLimit: 10,
      maxLimit: 100,
    })
    parsedQuery: ParsedQuery & { page: number; limit: number },
    @Res() res: Response,
  ) {
    const users = await this.userService.findAll(parsedQuery);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Users fetched successfully',
      meta: users.meta,
      data: users.data,
    });
  }

  @Get('/me')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR)
  async getProfile(@Req() req: Request, @Res() res: Response) {
    const token = req?.headers?.cookie?.split('=')[1];

    const result = await this.userService.me(token as string);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'User profile fetched successfully',
      data: result,
    });
  }

  @Get('/me/stats')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR)
  async getStats(@Req() req: Request, @Res() res: Response) {
    const userId = req?.user?.id;
    if (!userId) throw new Error('User not found');

    const stats = await this.userService.getUserStats(userId);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'User stats fetched successfully',
      data: stats,
    });
  }

  @Patch('/me')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR)
  async update(
    // @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const id = req?.user?.id;
    if (!id) throw new Error('User not found');

    const updatedUser = await this.userService.update(id, updateUserDto);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'User updated successfully',
      data: updatedUser,
    });
  }

  @Delete('/me')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR)
  async deleteMyAccount(
    @Body() payload: { password: string },
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const id = req?.user?.id;
    if (!id) throw new Error('User not found');
    const removedUser = await this.userService.deleteMyAccount(
      id,
      payload.password,
    );

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'User deleted successfully',
      data: removedUser,
    });
  }

  @Get('/block-by-me')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR)
  async myBlocks(@Req() req: Request, @Res() res: Response) {
    const userId = req?.user?.id;

    const result = await this.userService.userBlockByMe(userId as string);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Users blocked by me fetched successfully',
      data: result,
    });
  }

  @Get('/blocked-me')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR)
  async myBlocked(@Req() req: Request, @Res() res: Response) {
    const userId = req?.user?.id;

    const result = await this.userService.userBlockedMe(userId as string);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'Users blocked me fetched successfully',
      data: result,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @Res() res: Response) {
    const user = await this.userService.findOne(id);

    res.status(HttpStatus.OK).json({
      status: 'success',
      message: 'User fetched successfully',
      data: user,
    });
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  async deleteAccountByAdmin(@Param('id') id: string) {
    const removedUser = await this.userService.deleteAccountByAdmin(id);

    return {
      status: 'success',
      message: 'User removed successfully',
      data: removedUser,
    };
  }
}
