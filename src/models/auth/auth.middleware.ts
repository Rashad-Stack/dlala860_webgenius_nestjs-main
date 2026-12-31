import {
  Injectable,
  NestMiddleware,
  UnauthorizedException,
} from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { JwtService } from '@nestjs/jwt';
import { User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';

export interface AuthenticatedRequest extends Request {
  user?: User;
}

@Injectable()
export class AuthMiddleware implements NestMiddleware {
  constructor(
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
  ) {}

  async use(
    req: AuthenticatedRequest,
    _res: Response,
    next: NextFunction,
  ): Promise<void> {
    const token = this.extractToken(req);

    if (!token) {
      throw new UnauthorizedException('Missing authentication token');
    }

    const payload = await this.verifyToken(token);
    const user = await this.prisma.user.findUnique({
      where: { id: payload.userId, accountStatus: 'ACTIVE' },
    });

    if (!user) {
      throw new UnauthorizedException('User not authorized');
    }

    req.user = user;
    next();
  }

  private extractBearerToken(req: Request): string | undefined {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      return undefined;
    }

    const [scheme, token] = authHeader.split(' ');
    return scheme === 'Bearer' && token ? token : undefined;
  }

  private extractTokenFromCookies(req: Request): string | undefined {
    const cookieHeader = req.headers.cookie;

    if (!cookieHeader) {
      return undefined;
    }

    const cookies = cookieHeader
      .split(';')
      .reduce<Record<string, string>>((acc, cookie) => {
        const [rawName, ...rawValue] = cookie.trim().split('=');
        if (!rawName) return acc;
        acc[rawName] = rawValue.join('=');
        return acc;
      }, {});

    return cookies.token;
  }

  private extractToken(req: Request): string | undefined {
    return this.extractTokenFromCookies(req) ?? this.extractBearerToken(req);
  }

  private async verifyToken(token: string): Promise<{ userId: string }> {
    try {
      return await this.jwtService.verifyAsync<{ userId: string }>(token);
    } catch {
      throw new UnauthorizedException('Invalid authentication token');
    }
  }
}
