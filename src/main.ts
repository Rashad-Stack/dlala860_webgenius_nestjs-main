import {
  AbstractHttpAdapter,
  HttpAdapterHost,
  NestFactory,
} from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import cookieParser from 'cookie-parser';
import type { Request, Response } from 'express';
import express from 'express';
import session from 'express-session';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './common/all-exceptions.filter.js';
import { setupSwagger } from './config/swagger.config.js';
import { SeedService } from './prisma/seed.service.js';

async function bootstrap() {
  const __dirname = dirname(fileURLToPath(import.meta.url));
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  const publicPath: string = join(__dirname, '..', 'public');
  // Serve static files (removes /favicon.ico warning)
  app.use(express.static(publicPath));

  // Seed users if database is empty
  const seedService = app.get(SeedService);
  await seedService.seedUsers();

  // Move static assets configuration BEFORE other middleware
  app.useStaticAssets(join(process.cwd(), 'src', 'view', 'assets'), {
    prefix: '/assets/',
  });

  // Setup Swagger
  setupSwagger(app);

  app.setGlobalPrefix('api/v1', {
    exclude: [
      'admin/(.*)',
      '',
      'checkout',
      'subscription/success',
      'subscription/webhook',
    ],
  });

  // CORS Configuration - MUST be before cookieParser
  app.enableCors({
    // origin: process.env.CORS_ORIGINS?.split(',') || [
    //   'http://localhost:5173',
    // ],
    origin: [
      'http://localhost:5173',
      'https://sons-earlier-couples-refined.trycloudflare.com',
      'https://dlalafrontend.mdibrahimshimul.live',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    credentials: true, // ✅ This is correct
    allowedHeaders: ['Content-Type', 'Authorization'],
    exposedHeaders: ['set-cookie'], // Allow frontend to see set-cookie header
  });

  // Enable cookie parsing
  app.use(cookieParser());

  const sessionSecret =
    process.env.ADMIN_SESSION_SECRET ?? 'change-this-in-production';

  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 24 * 60 * 60 * 1000,
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        path: '/',
      },
    }),
  );

  app.setBaseViewsDir(join(process.cwd(), 'src', 'view'));
  app.setViewEngine('hbs');

  const { httpAdapter } = app.get(HttpAdapterHost);
  app.useGlobalFilters(
    new AllExceptionsFilter(
      httpAdapter as AbstractHttpAdapter<unknown, Request, Response>,
    ),
  );

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
}

bootstrap().catch(console.error);
