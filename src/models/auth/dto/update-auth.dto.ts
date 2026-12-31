import { PartialType } from '@nestjs/mapped-types';
import { LoginDto } from './login-auth.dto.js';

export class UpdateAuthDto extends PartialType(LoginDto) {}
