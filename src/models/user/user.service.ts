import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import {
  executeQuery,
  ParsedQuery,
} from '../../decorators/query-builder.decorator.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { FlagService } from '../../services/flag.service.js';
import { StripeService } from '../subscription/stripe.service.js';

@Injectable()
export class UserService {
  constructor(
    private readonly prisma: PrismaService,
    private jwtService: JwtService,
    private flagService: FlagService,
    private stripeService: StripeService,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const { dateOfBirth, passwordHash, ...rest } = createUserDto;
    const normalizedDateOfBirth = this.normalizeDateOfBirth(dateOfBirth);

    const saltOrRounds = Number(process.env.BCRYPT_SALT_OR_ROUNDS);
    const hash = await bcrypt.hash(passwordHash, saltOrRounds);

    let countryFlag: string | null = null;
    if (createUserDto.country) {
      countryFlag = await this.flagService.getCountryCode(
        createUserDto.country,
      );
    }

    const user = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          ...rest,
          passwordHash: hash,
          countryFlag,
          avatarUrl: rest.avatarUrl || process.env.DEFAULT_AVATAR_URL,
          ...(normalizedDateOfBirth !== undefined
            ? { dateOfBirth: normalizedDateOfBirth }
            : {}),
        },
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
          dateOfBirth: true,
          country: true,
          countryFlag: true,
          studyField: true,
          avatarUrl: true,
          bio: true,
          role: true,
          accountStatus: true,
          timezone: true,
        },
      });

      const stripeCustomer = await this.stripeService.createCustomer(
        user.email,
        user.name,
      );

      await tx.user.update({
        where: { id: user.id },
        data: {
          isVerified: true,
          stripeCustomerId: stripeCustomer.id,
        },
      });

      const token = this.jwtService.sign({
        email: user.email,
        userId: user.id,
        role: user.role,
      });

      return { ...user, stripeCustomerId: stripeCustomer.id, token };
    });

    return user;
  }

  async confirmUser(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Create Stripe customer
    const stripeCustomer = await this.stripeService.createCustomer(
      user.email,
      user.name,
    );

    // Update user with Stripe customer ID and verify status
    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        isVerified: true,
        stripeCustomerId: stripeCustomer.id,
      },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        isVerified: true,
        stripeCustomerId: true,
      },
    });
  }

  async findAll(parsedQuery: ParsedQuery & { page: number; limit: number }) {
    const defaultUserSelect = {
      id: true,
      email: true,
      username: true,
      name: true,
      dateOfBirth: true,
      country: true,
      countryFlag: true,
      studyField: true,
      avatarUrl: true,
      bio: true,
      role: true,
      accountStatus: true,
      timezone: true,
    };

    const finalSelect = {
      ...(parsedQuery.select || {}),
      ...defaultUserSelect,
    };

    return await executeQuery(this.prisma.user, {
      ...parsedQuery,
      select: finalSelect,
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        dateOfBirth: true,
        country: true,
        countryFlag: true,
        studyField: true,
        avatarUrl: true,
        bio: true,
        role: true,
        accountStatus: true,
        timezone: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with id "${id}" not found`);
    }

    return user;
  }

  async me(token: string) {
    const decoded = this.jwtService.verify<{
      userId: string;
      email: string;
      role: string;
    }>(token);

    if (!decoded) {
      throw new UnauthorizedException('Invalid authentication');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: decoded['userId'], accountStatus: 'ACTIVE' },
      select: {
        id: true,
        email: true,
        username: true,
        name: true,
        dateOfBirth: true,
        country: true,
        countryFlag: true,
        studyField: true,
        avatarUrl: true,
        bio: true,
        role: true,
        accountStatus: true,
        timezone: true,
        createdAt: true,
        updatedAt: true,
        _count: {
          select: {
            receivedFriendRequests: true,
            sentFriendRequests: true,
          },
        },
      },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid authentication');
    }

    const { _count, ...userData } = user;
    return {
      ...userData,
      friendCount: _count,
    };
  }

  async userBlockByMe(userId: string) {
    const result = await this.prisma.userBlock.findMany({
      where: {
        blockerId: userId,
      },
      select: {
        blockedUser: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            dateOfBirth: true,
            country: true,
            countryFlag: true,
            studyField: true,
            avatarUrl: true,
            bio: true,
            role: true,
            accountStatus: true,
            timezone: true,
          },
        },
      },
    });

    return result;
  }

  async userBlockedMe(userId: string) {
    const result = await this.prisma.userBlock.findMany({
      where: {
        blockedUserId: userId,
      },
      select: {
        blocker: {
          select: {
            id: true,
            email: true,
            username: true,
            name: true,
            dateOfBirth: true,
            country: true,
            countryFlag: true,
            studyField: true,
            avatarUrl: true,
            bio: true,
            role: true,
            accountStatus: true,
            timezone: true,
          },
        },
      },
    });

    return result;
  }

  async getUserStats(userId: string) {
    const now = new Date();
    const startOfToday = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const startOfYesterday = new Date(startOfToday);
    startOfYesterday.setDate(startOfYesterday.getDate() - 1);
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - 7);
    const startOfLastWeek = new Date(startOfWeek);
    startOfLastWeek.setDate(startOfLastWeek.getDate() - 7);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      todayMinutes,
      yesterdayMinutes,
      thisWeekMinutes,
      lastWeekMinutes,
      thisWeekSessions,
      monthlyMetric,
    ] = await Promise.all([
      this.prisma.studySession.aggregate({
        where: {
          startedById: userId,
          startedAt: { gte: startOfToday },
          status: 'COMPLETED',
        },
        _sum: { focusMinutes: true },
      }),
      this.prisma.studySession.aggregate({
        where: {
          startedById: userId,
          startedAt: { gte: startOfYesterday, lt: startOfToday },
          status: 'COMPLETED',
        },
        _sum: { focusMinutes: true },
      }),
      this.prisma.studySession.aggregate({
        where: {
          startedById: userId,
          startedAt: { gte: startOfWeek },
          status: 'COMPLETED',
        },
        _sum: { focusMinutes: true },
      }),
      this.prisma.studySession.aggregate({
        where: {
          startedById: userId,
          startedAt: { gte: startOfLastWeek, lt: startOfWeek },
          status: 'COMPLETED',
        },
        _sum: { focusMinutes: true },
      }),
      this.prisma.studySession.count({
        where: {
          startedById: userId,
          startedAt: { gte: startOfWeek },
          status: 'COMPLETED',
        },
      }),
      this.prisma.userMetric.findFirst({
        where: { userId, periodType: 'MONTHLY', periodStart: startOfMonth },
        select: { rankPosition: true, score: true },
      }),
    ]);

    const todayHours = Math.floor((todayMinutes._sum.focusMinutes || 0) / 60);
    const todayMins = (todayMinutes._sum.focusMinutes || 0) % 60;
    const yesterdayTotal = yesterdayMinutes._sum.focusMinutes || 0;
    const todayTotal = todayMinutes._sum.focusMinutes || 0;
    const diffMinutes = todayTotal - yesterdayTotal;

    const thisWeekHours = Math.floor(
      (thisWeekMinutes._sum.focusMinutes || 0) / 60,
    );
    const lastWeekHours = Math.floor(
      (lastWeekMinutes._sum.focusMinutes || 0) / 60,
    );
    const weekDiff = thisWeekHours - lastWeekHours;

    const totalUsers = await this.prisma.user.count({
      where: { accountStatus: 'ACTIVE' },
    });
    const rank = monthlyMetric?.rankPosition || 0;
    const topPercentage =
      totalUsers > 0
        ? (((totalUsers - rank) / totalUsers) * 100).toFixed(0)
        : 0;

    return {
      today: {
        hours: todayHours,
        minutes: todayMins,
        totalMinutes: todayTotal,
        comparison: diffMinutes,
        comparisonText:
          diffMinutes >= 0
            ? `+${diffMinutes}min vs yesterday`
            : `${diffMinutes}min vs yesterday`,
      },
      thisWeek: {
        hours: thisWeekHours,
        totalMinutes: thisWeekMinutes._sum.focusMinutes || 0,
        comparison: weekDiff,
        comparisonText:
          weekDiff >= 0
            ? `+${weekDiff}hrs vs last week`
            : `${weekDiff}hrs vs last week`,
      },
      session: {
        count: thisWeekSessions,
        text: `${thisWeekSessions} this week`,
      },
      rank: {
        position: rank || 0,
        text: rank ? `#${rank}` : 'Unranked',
        topPercentage: `Top ${topPercentage}% this month`,
      },
    };
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const userFromDB = await this.prisma.user.findUnique({
      where: { id, accountStatus: 'ACTIVE' },
    });

    if (!userFromDB) {
      throw new NotFoundException(`User with id "${id}" not found`);
    }

    const { dateOfBirth, ...rest } = updateUserDto;
    const normalizedDateOfBirth = this.normalizeDateOfBirth(dateOfBirth);

    let countryFlag: string | null = null;
    if (updateUserDto.country) {
      countryFlag = await this.flagService.getCountryCode(
        updateUserDto.country,
      );
    }

    try {
      return await this.prisma.user.update({
        where: { id: userFromDB.id },
        data: {
          ...rest,
          countryFlag: updateUserDto.country
            ? countryFlag
            : userFromDB.countryFlag,
          ...(normalizedDateOfBirth !== undefined
            ? { dateOfBirth: normalizedDateOfBirth }
            : {}),
        },
        select: {
          id: true,
          email: true,
          username: true,
          name: true,
          dateOfBirth: true,
          country: true,
          countryFlag: true,
          studyField: true,
          avatarUrl: true,
          bio: true,
          role: true,
          accountStatus: true,
          timezone: true,
        },
      });
    } catch (error) {
      this.handlePrismaNotFound(error, id);
    }
  }

  async deleteAccountByAdmin(id: string) {
    const userFromDB = await this.prisma.user.findUnique({
      where: { id, accountStatus: 'ACTIVE' },
    });

    if (!userFromDB) {
      throw new NotFoundException(`User not found!`);
    }

    return await this.prisma.user.update({
      where: { id: userFromDB.id },
      data: { accountStatus: 'DEACTIVATED' },
    });
  }

  async deleteMyAccount(id: string, passwordHash: string) {
    const userFromDB = await this.prisma.user.findUnique({
      where: { id, accountStatus: 'ACTIVE' },
    });

    if (!userFromDB) throw new NotFoundException(`User not found!`);

    if (!passwordHash) throw new UnauthorizedException('Password incorrect!');

    const password = await bcrypt.compare(
      passwordHash,
      userFromDB.passwordHash,
    );

    if (!password) throw new UnauthorizedException('Password incorrect!');

    return await this.prisma.user.update({
      where: { id: userFromDB.id },
      data: { accountStatus: 'DEACTIVATED' },
    });
  }

  private handlePrismaNotFound(error: unknown, id: string): never {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === 'P2025'
    ) {
      throw new NotFoundException(`User with id "${id}" not found`);
    }

    throw error;
  }

  private normalizeDateOfBirth(
    dateOfBirth?: string | Date | null,
  ): Date | null | undefined {
    if (dateOfBirth === undefined) {
      return undefined;
    }

    if (dateOfBirth === null) {
      return null;
    }

    return typeof dateOfBirth === 'string'
      ? new Date(dateOfBirth)
      : dateOfBirth;
  }
}
