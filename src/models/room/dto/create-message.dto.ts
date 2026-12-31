import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const CreateMessageSchema = z.object({
  content: z.string().min(1, 'Content is required'),
  files: z
    .array(
      z.object({
        url: z.url('File URL must be a valid URL'),
        type: z.string().min(1, 'File type is required'),
      }),
    )
    .optional(),
  roomId: z.string().min(1, 'Room ID is required'),
  senderId: z.string().min(1, 'Sender ID is required'),
  receiverId: z.string().min(1, 'Receiver ID is required'),
});

export class CreateMessageDto extends createZodDto(CreateMessageSchema) {}
