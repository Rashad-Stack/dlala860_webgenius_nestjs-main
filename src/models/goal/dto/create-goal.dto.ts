import { GoalStatus, GoalVisibility } from '@prisma/client';
import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const CreateGoalSchema = z.object({
  roomId: z.string(),
  title: z.string(),
  topic: z.string(),
  category: z.string(),
  targetSessions: z.number(),
  targetMinutes: z.number(),
  dueAt: z.string(),
  status: z.enum(GoalStatus).optional(),
  visibility: z.enum(GoalVisibility).optional(),
  description: z.string(),
  metadata: z.object({}).optional(),
});

export class CreateGoalDto extends createZodDto(CreateGoalSchema) {}
