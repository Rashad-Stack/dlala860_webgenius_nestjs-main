import { createZodDto } from 'nestjs-zod';
import z from 'zod';

const SetNewPasswordSchema = z.object({
  currentPassword: z.string(),
  newPassword: z.string().min(8).max(20),
  confirmNewPassword: z.string().min(8).max(20),
});

export class SetNewPasswordDto extends createZodDto(SetNewPasswordSchema) {}
