// src/prisma/seed.service.ts
import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import * as bcrypt from 'bcrypt';

@Injectable()
export class SeedService {
  private readonly logger = new Logger(SeedService.name);

  constructor(private prisma: PrismaService) {}

  async seedUsers(): Promise<void> {
    const userCount = await this.prisma.user.count();

    if (userCount === 0) {
      this.logger.log(
        'No users found. Seeding default admin useer-index=2 reference-tracker>ce-tracker>r...',
      );

      await this.prisma.user.create({
        data: {
          email: process.env.DEFAULT_ADMIN_EMAIL as string,
          username: 'admin',
          passwordHash: await bcrypt.hash(
            process.env.DEFAULT_ADMIN_PASSWORD as string,
            10,
          ),
          role: 'SUPER_ADMIN',
          name: 'Administrator Account',
          timezone: 'Asia/Dhaka',
          dateOfBirth: new Date('1898-01-01'),
          country: 'Bangladesh',
          studyField: 'Computer Science',
          avatarUrl: process.env.DEFAULT_AVATAR_URL,
          bio: 'Hello, I am Administrator of this platform.',
          accountStatus: 'ACTIVE',
        },
      });

      this.logger.log('Default admin user seeded successfully');
    } else {
      this.logger.log(
        `Database already has ${userCount} users. Skipping seed.`,
      );
    }
  }
}
