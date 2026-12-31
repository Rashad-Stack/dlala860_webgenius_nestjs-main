import { Injectable, NotFoundException } from '@nestjs/common';
import { NotificationType } from '@prisma/client';
import { Observable, Subject } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service.js';

type TNotificationPayload = {
  id?: string;
  type: NotificationType;
  title: string;
  body: string;
  entityType?: string | null;
  entityId?: string | null;
  data?: any;
  createdAt?: Date;
};

@Injectable()
export class NotificationService {
  constructor(private prisma: PrismaService) {}

  private subjects = new Map<string, Subject<TNotificationPayload>>();

  private getSubject(userId: string) {
    let s = this.subjects.get(userId);
    if (!s) {
      s = new Subject<TNotificationPayload>();
      this.subjects.set(userId, s);
    }
    return s;
  }

  // Return an Observable that controllers can return for SSE
  subscribe(userId: string): Observable<TNotificationPayload> {
    return this.getSubject(userId).asObservable();
  }

  // Create DB record and emit to the user's SSE stream
  async sendNotification(
    userId: string,
    type: NotificationType,
    title: string,
    body: string,
    opts?: {
      entityType?: string;
      entityId?: string;
      data?: Record<string, any>;
    },
  ) {
    const created = await this.prisma.userNotification.create({
      data: {
        userId,
        type: type,
        title,
        body,
        entityType: opts?.entityType ?? null,
        entityId: opts?.entityId ?? null,
        data: opts?.data ?? undefined,
      },
    });

    // emit to SSE stream if someone is connected
    const subject = this.subjects.get(userId);
    const payload: TNotificationPayload = {
      id: created.id,
      type: created.type,
      title: created.title,
      body: created.body,
      entityType: created.entityType ?? undefined,
      entityId: created.entityId ?? undefined,
      data: created.data ?? undefined,
      createdAt: created.createdAt,
    };

    subject?.next(payload);

    return created;
  }

  async findAll(userId: string) {
    const notifications = await this.prisma.userNotification.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const unreadCount = await this.prisma.userNotification.count({
      where: {
        userId,
        readAt: null,
      },
    });

    return { notifications, unreadCount };
  }

  async readNotification(notificationId: string) {
    const notification = await this.prisma.userNotification.findUnique({
      where: {
        id: notificationId,
      },
    });

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    const updatedNotification = await this.prisma.userNotification.update({
      where: {
        id: notificationId,
      },
      data: {
        readAt: new Date(),
      },
    });

    return updatedNotification;
  }
}
