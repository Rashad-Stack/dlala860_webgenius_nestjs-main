import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
} from '@nestjs/common';
import { PlanService } from './plan.service.js';
import { SubscriptionPlanDto } from './dto/subscription.dto.js';

@Controller('plans')
export class PlanController {
  constructor(private planService: PlanService) {}

  @Post()
  async createPlan(@Body() data: Omit<SubscriptionPlanDto, 'id'>) {
    return this.planService.createPlan(data);
  }

  @Get()
  async getAllPlans() {
    return this.planService.getAllPlans();
  }

  @Get(':id')
  async getPlanById(@Param('id') id: string) {
    return this.planService.getPlanById(id);
  }

  @Put(':id')
  async updatePlan(
    @Param('id') id: string,
    @Body() data: Partial<SubscriptionPlanDto>,
  ) {
    return this.planService.updatePlan(id, data);
  }

  @Delete(':id')
  async deactivatePlan(@Param('id') id: string) {
    return this.planService.deactivatePlan(id);
  }
}
