import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { NotificationService } from './notification.service.js';
import { Cron } from '@nestjs/schedule';

@Injectable()
export class NotificationScheduler {
  private readonly logger = new Logger(NotificationScheduler.name);

  constructor(
    private prisma: PrismaService,
    private notificationService: NotificationService,
  ) {}

  // Runs every minute and checks user preferences for study reminders
  @Cron('*/1 * * * *')
  async handleStudyReminders() {
    try {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const hhmm = `${hh}:${mm}`;

      const prefs = await this.prisma.userPreference.findMany({
        where: { studyReminderEnabled: true },
        include: { user: true },
      });

      for (const p of prefs) {
        if (!p.dailyReminderAt) continue;
        if (p.dailyReminderAt === hhmm) {
          await this.notificationService.sendNotification(
            p.userId,
            'STUDY_REMINDER',
            'Time to study',
            `Your scheduled study reminder for ${p.dailyReminderAt}`,
            { data: { minutes: p.defaultFocusMinutes } },
          );
        }
      }
    } catch (err) {
      this.logger.error('Error in study reminder cron', err);
    }
  }

  // Daily motivation - runs once daily at 08:00 server time
  @Cron('0 8 * * *')
  async handleDailyMotivation() {
    try {
      const users = await this.prisma.user.findMany({
        where: { accountStatus: 'ACTIVE' },
        select: { id: true },
      });

      for (const u of users) {
        await this.notificationService.sendNotification(
          u.id,
          'DAILY_MOTIVATION',
          'Daily Motivation',
          'Keep going! Make today productive — one focus session at a time.',
          {},
        );
      }
    } catch (err) {
      this.logger.error('Error in study reminder cron', err);
    }
  }
}
