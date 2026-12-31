import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const CreateAchievementSchema = z.object({
  code: z.string().min(1, 'Code is required'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  icon: z.string().optional(),
  badge: z.string().optional(),
  points: z.number().int().nonnegative().default(0),
  category: z
    .enum(['STUDY', 'SOCIAL', 'LEARNING', 'MILESTONE'])
    .default('STUDY'),
  unlockedAt: z.string().optional(),
});

export class CreateAchievementDto extends createZodDto(
  CreateAchievementSchema,
) {}

const UpdateAchievementSchema = CreateAchievementSchema.partial();
export class UpdateAchievementDto extends createZodDto(
  UpdateAchievementSchema,
) {}
