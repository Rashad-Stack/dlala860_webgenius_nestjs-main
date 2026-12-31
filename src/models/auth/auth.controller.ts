import {
  Body,
  Controller,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { type Request, type Response } from 'express';
import { Roles } from '../../decorators/roles.decorator.js';
import { RolesGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { LoginDto } from './dto/login-auth.dto.js';
import { SetNewPasswordDto } from './dto/set-new-password.dto.js';

@Controller('auth')
@UseGuards(RolesGuard)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('/login')
  async login(@Body() createAuthDto: LoginDto, @Res() res: Response) {
    const token = await this.authService.login(createAuthDto);

    res.cookie('token', token, {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
    });

    res.status(200).json({
      status: 'success',
      message: 'User logged in successfully',
      data: { token },
    });
  }

  @Post('/forget-password')
  async forgetPassword(
    @Body() payload: { email: string },
    @Res() res: Response,
  ) {
    const result = await this.authService.forgetPassword(payload.email);

    res.status(200).json({
      status: 'success',
      message: result,
    });
  }

  @Post('/reset-password')
  async resetPassword(
    @Body() payload: { password: string; token: string },
    @Res() res: Response,
  ) {
    const result = await this.authService.resetPassword(payload);

    res.status(200).json({
      status: 'success',
      message: result,
    });
  }

  @Post('/set-new-password')
  @Roles(UserRole.ADMIN, UserRole.USER, UserRole.MODERATOR)
  async setNewPassword(
    @Body() payload: SetNewPasswordDto,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const userId = req?.user?.id;
    if (!userId) throw new UnauthorizedException('User not found');

    const result = await this.authService.setNewPassword(userId, payload);

    res.status(200).json({
      status: 'success',
      message: result,
    });
  }

  @Post('/logout')
  logout(@Res() res: Response) {
    res.clearCookie('token', {
      maxAge: 24 * 60 * 60 * 1000,
      httpOnly: true,
      secure: true,
      sameSite: 'none',
      path: '/',
    });

    res.status(200).json({
      status: 'success',
      message: 'User logged out successfully',
    });
  }
}
