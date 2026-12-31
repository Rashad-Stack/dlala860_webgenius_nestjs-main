import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Post,
  type RawBodyRequest,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { BillingCycle, UserRole } from '@prisma/client';
import type { Request } from 'express';
import { RolesGuard } from '../auth/auth.guard.js';
import { StripeService } from './stripe.service.js';
import { SubscriptionService } from './subscription.service.js';
import { Roles } from '../../decorators/roles.decorator.js';

@Controller('subscription')
@UseGuards(RolesGuard)
export class SubscriptionController {
  constructor(
    private subscriptionService: SubscriptionService,
    private stripeService: StripeService,
  ) {}

  @Post('checkout')
  @Roles(UserRole.MODERATOR, UserRole.ADMIN, UserRole.USER)
  async createCheckout(
    @Body()
    body: {
      planId: string;
      billingCycle: BillingCycle;
    },
    @Req() req: Request,
  ) {
    const userId = req.user?.id;

    if (!userId) {
      throw new UnauthorizedException('User ID not found in request');
    }

    return this.subscriptionService.createCheckoutSession(
      userId,
      body.planId,
      body.billingCycle,
    );
  }

  @Post('portal')
  @Roles(UserRole.MODERATOR, UserRole.ADMIN, UserRole.USER)
  async createPortal(@Req() req: Request) {
    const userId = req.user?.id;
    if (!userId) {
      throw new UnauthorizedException('User ID not found in request');
    }

    return this.subscriptionService.createPortalSession(userId);
  }

  @Get('user/:userId')
  async getUserSubscriptions(@Param('userId') userId: string) {
    return this.subscriptionService.getUserSubscriptions(userId);
  }

  @Delete(':subscriptionId')
  async cancelSubscription(@Param('subscriptionId') subscriptionId: string) {
    return this.subscriptionService.cancelSubscription(subscriptionId);
  }

  @Post('webhook')
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!req.rawBody) {
      throw new BadRequestException(
        'Raw body is required for webhook verification',
      );
    }

    if (!signature) {
      throw new BadRequestException('Stripe signature is required');
    }

    try {
      const event = this.stripeService.constructWebhookEvent(
        req.rawBody,
        signature,
      );
      await this.subscriptionService.handleWebhook(event);
      return { received: true };
    } catch (error) {
      console.error('Webhook verification error:', error);
      throw new BadRequestException('Invalid webhook signature');
    }
  }
}
