import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Request } from 'express';
import { RolesGuard } from '../auth/auth.guard.js';
import { CreateChatDto } from './dto/create-chat.dto.js';
import { QueryDto } from './dto/query.dto.js';
import { UpdateChatDto } from './dto/update-chat.dto.js';
import { MessageService } from './message.service.js';

@UseGuards(RolesGuard)
@Controller('message')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  @Post()
  create(@Req() req: Request, @Body() createChatDto: CreateChatDto) {
    const userId = req?.user?.id as string;

    return this.messageService.create(userId, createChatDto);
  }

  @Get()
  findAll(@Req() req: Request, @Query() query: QueryDto) {
    const userId = req?.user?.id as string;
    return this.messageService.findAll(userId, query);
  }

  @Get(':id')
  findOne(@Req() req: Request, @Param('id') id: string) {
    const userId = req?.user?.id as string;
    return this.messageService.findOne(userId, id);
  }

  @Patch(':id')
  @UseInterceptors(FileInterceptor('file'))
  update(
    @Req() req: Request,
    @Param('id') id: string,
    @UploadedFile() file: Express.Multer.File,
    @Body() updateChatDto: UpdateChatDto,
  ) {
    const userId = req?.user?.id as string;
    return this.messageService.update(userId, id, updateChatDto);
  }

  @Delete(':id')
  remove(@Req() req: Request, @Param('id') id: string) {
    const userId = req?.user?.id as string;
    return this.messageService.remove(userId, id);
  }

  @Get(':chatId/messages')
  getChatMessages(
    @Req() req: Request,
    @Param('chatId') chatId: string,
    @Query() query: QueryDto,
  ) {
    const userId = req?.user?.id as string;
    return this.messageService.allMessagesInChat(userId, chatId, query);
  }
}
