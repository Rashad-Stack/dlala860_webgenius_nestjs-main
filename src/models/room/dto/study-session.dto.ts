import z from 'zod';
import { SessionStatus, SessionType } from '@prisma/client';
import { createZodDto } from 'nestjs-zod';

const StudySessionSchema = z.object({
  focusMinutes: z.number(),
  // endedAt: z.string(),
  summary: z.string().nullable(),
  sessionType: z.enum(SessionType).optional(),
  status: z.enum(SessionStatus).optional(),
});

export class StudySessionDto extends createZodDto(StudySessionSchema) {}
