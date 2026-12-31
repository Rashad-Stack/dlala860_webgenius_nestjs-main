import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const CreateTaskSchema = z.object({
  title: z.string(),
  description: z.string().optional(),
  dueAt: z.string().optional(),
  completedAt: z.string().optional(),
  orderIndex: z.number(),
  estimatedMinutes: z.number().optional(),
});

export class CreateTaskDto extends createZodDto(CreateTaskSchema) {}
