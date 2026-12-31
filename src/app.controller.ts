import {
  Controller,
  Get,
  Post,
  Res,
  Query,
  Req,
  Headers,
  type RawBodyRequest,
} from '@nestjs/common';
import { AppService } from './app.service.js';
import { SubscriptionService } from './models/subscription/subscription.service.js';
import { StripeService } from './models/subscription/stripe.service.js';
import { type Response, type Request } from 'express';

@Controller()
export class AppController {
  constructor(
    private readonly appService: AppService,
    private readonly subscriptionService: SubscriptionService,
    private readonly stripeService: StripeService,
  ) {}

  @Get()
  getHello(@Res() res: Response) {
    res.render('pages/welcome');
  }

  @Get('checkout')
  getCheckout(
    @Query('client_secret') clientSecret: string,
    @Res() res: Response,
  ) {
    // Render checkout page or redirect to frontend checkout
    res.render('pages/checkout', { clientSecret });
  }

  @Get('subscription/success')
  getSubscriptionSuccess(@Res() res: Response) {
    res.render('pages/success');
  }

  @Post('subscription/webhook')
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    if (!req.rawBody) {
      throw new Error('Raw body is required for webhook verification');
    }
    const event = this.stripeService.constructWebhookEvent(
      req.rawBody,
      signature,
    );
    await this.subscriptionService.handleWebhook(event);
    return { received: true };
  }
}
