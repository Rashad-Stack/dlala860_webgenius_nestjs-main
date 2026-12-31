import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { MailerService } from '../../mailer/mailer.service.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { LoginDto } from './dto/login-auth.dto.js';
import { SetNewPasswordDto } from './dto/set-new-password.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private jwtService: JwtService,
    private readonly mailerService: MailerService,
  ) {}

  async login(loginDto: LoginDto) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: loginDto.email, accountStatus: 'ACTIVE' },
      });

      if (!user) {
        throw new UnauthorizedException('User not found');
      }

      const password = await bcrypt.compare(
        loginDto.password,
        user.passwordHash,
      );

      if (!password) {
        throw new NotFoundException('Password incorrect');
      }

      const token = this.jwtService.sign({
        email: user.email,
        userId: user.id,
        role: user.role,
      });

      return token;
    } catch (error) {
      throw new UnauthorizedException(error);
    }
  }

  async forgetPassword(email: string) {
    const user = await this.prisma.user.findUnique({ where: { email } });

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    const token = this.jwtService.sign(
      {
        email,
        userId: user?.id,
        role: user?.role,
      },
      { expiresIn: '5m' },
    );

    const resetPasswordUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await this.mailerService.sendEmail(
      user.email, // Recipient's email
      'Forgot Password', // Email subject
      'forget-password', // Template name (should match the name of the template file in the 'templates' folder)
      { name: `${user?.name}`, resetPasswordUrl }, // Context (data to inject into the template)
    );

    return 'Email sent successfully';
  }

  async resetPassword(resetPassword: { password: string; token: string }) {
    if (!resetPassword || !resetPassword.password || !resetPassword.token) {
      new BadRequestException('Missing required fields');
    }

    const decodedToken = this.jwtService.verify<{
      userId: string;
      email: string;
      role: string;
    }>(resetPassword.token);

    // Hash the new password
    const passwordHash = await bcrypt.hash(resetPassword.password, 10);

    // Update the user's password in the database
    await this.prisma.user.update({
      where: { id: decodedToken.userId },
      data: { passwordHash },
    });

    return 'Password reset successfully';
  }

  async setNewPassword(userId: string, payload: SetNewPasswordDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId, accountStatus: 'ACTIVE' },
    });

    if (!user) throw new UnauthorizedException('User not found');

    const userCurrentPassword = await bcrypt.compare(
      payload.currentPassword,
      user.passwordHash,
    );

    if (!userCurrentPassword)
      throw new UnauthorizedException('Current password incorrect!');

    if (payload.newPassword !== payload.confirmNewPassword)
      throw new BadRequestException(
        'New passwords and Confirm password do not match!',
      );

    const passwordHash = await bcrypt.hash(payload.newPassword, 10);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { passwordHash },
    });

    return 'Password reset successfully';
  }
}
