import { PartialType } from '@nestjs/mapped-types';
import { CreateStreamDto } from './create-stream.dto.js';

export class UpdateStreamDto extends PartialType(CreateStreamDto) {}
