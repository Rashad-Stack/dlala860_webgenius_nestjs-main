import { AccountStatus, UserRole } from '@prisma/client';
import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const CreateUserSchema = z.object({
  email: z.string(),
  username: z.string(),
  passwordHash: z.string(),
  name: z.string(),
  dateOfBirth: z.string().optional(),
  country: z.string().optional(),
  studyField: z.string().optional(),
  avatarUrl: z.string().optional(),
  bio: z.string().optional(),
  role: z.enum(UserRole),
  accountStatus: z.enum(AccountStatus),
  timezone: z.string().optional(),
});

export class CreateUserDto extends createZodDto(CreateUserSchema) {}
