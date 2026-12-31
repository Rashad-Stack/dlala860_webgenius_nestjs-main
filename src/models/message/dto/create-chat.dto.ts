import { ChatType } from '@prisma/client';
import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const CreateChatSchema = z.object({
  type: z.enum(ChatType).default(ChatType.direct),
  name: z.string().min(1, 'Name is required').optional(),
  photoUrl: z.string().optional(),
  participantIds: z
    .array(z.string().min(1, 'Participant ID is required'))
    .min(1, 'At least one participant ID is required'),
});

export class CreateChatDto extends createZodDto(CreateChatSchema) {}
