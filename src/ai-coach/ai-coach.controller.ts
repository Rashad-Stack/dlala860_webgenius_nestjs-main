import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { RolesGuard } from '../models/auth/auth.guard.js';
import { AiCoachService } from './ai-coach.service.js';
@UseGuards(RolesGuard)
@Controller('ai-coach')
export class AiCoachController {
  constructor(private readonly aiCoachService: AiCoachService) {}

  @Post('chat')
  chat(@Req() req: Request, @Body() body: { message: string }) {
    const userId = req?.user?.id as string;
    return this.aiCoachService.sendMessage(userId, body.message);
  }

  @Get('messages')
  getMessages(@Req() req: Request) {
    const userId = req?.user?.id as string;
    return this.aiCoachService.getConversationHistory(userId);
  }
}
