import { createZodDto } from 'nestjs-zod';
import z from 'zod';
import { RoomPrivacy, RoomType } from '@prisma/client';

const CreateRoomSchema = z.object({
  name: z.string(),
  topic: z.string(),
  description: z.string(),
  privacy: z.enum(RoomPrivacy),
  roomType: z.enum(RoomType),
  capacity: z.number(),
  focusMinutes: z.number(),
  breakMinutes: z.number(),
});

export class CreateRoomDto extends createZodDto(CreateRoomSchema) {}
