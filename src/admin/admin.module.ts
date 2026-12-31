import AdminJS from 'adminjs';
import type { ThemeConfig } from 'adminjs';
import { Database, Resource } from '@adminjs/prisma';
import { Module } from '@nestjs/common';
import { AdminModule } from '@adminjs/nestjs';
import buildAdminResources from './admin.resources.js';
import { PrismaService } from '../prisma/prisma.service.js';
import Components, { componentLoader } from '../view/components/index.js';
import { dark, light } from '@adminjs/themes';
import { authenticate } from './admin.auth.js';
import { PlanService } from '../models/subscription/plan.service.js';
import { SubscriptionModule } from '../models/subscription/subscription.module.js';
import { RoomService } from '../models/room/room.service.js';
import { RoomModule } from '../models/room/room.module.js';
import { DashboardController } from './dashboard.controller.js';

const availableThemes: ThemeConfig[] = [dark, light];

AdminJS.registerAdapter({ Database, Resource });

@Module({
  imports: [
    SubscriptionModule,
    RoomModule,
    AdminModule.createAdminAsync({
      imports: [SubscriptionModule, RoomModule],
      inject: [PrismaService, PlanService, RoomService],
      useFactory: (
        prisma: PrismaService,
        planService: PlanService,
        roomService: RoomService,
      ) => ({
        adminJsOptions: {
          rootPath: '/admin',
          resources: buildAdminResources(prisma, planService, roomService),
          branding: {
            companyName: 'Admin - The Virtual Study Hall',
            logo: '/assets/logo.svg',
            favicon: '/assets/favicon.png',
            softwareName: 'The Virtual Study Hall',
            components: {
              SidebarResourceSection: Components.SidebarResourceSection,
              SidebarFooter: Components.SidebarFooter,
              TopBar: Components.TopBar,
            },
          },
          componentLoader: componentLoader,
          dashboard: {
            component: Components.Dashboard,
            name: 'Dashboard',
            icon: 'Dashboard',
          },
          defaultTheme: 'light',
          availableThemes,
        },
        auth: {
          authenticate,
          cookieName: 'adminjs',
          cookiePassword:
            process.env.ADMIN_COOKIE_PASSWORD ||
            'fallback-cookie-secret-change-in-production',
        },
        sessionOptions: {
          resave: false,
          saveUninitialized: false,
          secret:
            process.env.ADMIN_SESSION_SECRET ||
            'fallback-session-secret-change-in-production',
          cookie: {
            maxAge: 24 * 60 * 60 * 1000,
            secure: process.env.NODE_ENV === 'production',
            httpOnly: true,
          },
        },
      }),
    }),
  ],
  controllers: [DashboardController],
})
export class AdminJsModule {}
