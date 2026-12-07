import { Injectable } from '@nestjs/common';
import { NotificationAudience } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  async push(input: {
    userId?: string | null;
    audience?: NotificationAudience;
    title: string;
    body: string;
    data?: Record<string, unknown>;
  }) {
    return this.prisma.notification.create({
      data: {
        userId: input.userId ?? null,
        audience: input.audience ?? NotificationAudience.CUSTOMER,
        title: input.title,
        body: input.body,
        data: input.data as object | undefined,
      },
    });
  }

  /** Fan out to every active user holding a role (e.g. admins). */
  async pushRole(role: 'ADMIN' | 'SUPER_ADMIN' | 'CAFE_OWNER', title: string, body: string) {
    const users = await this.prisma.user.findMany({
      where: { roles: { has: role }, isActive: true },
      select: { id: true },
      take: 200,
    });
    if (!users.length) return;
    await this.prisma.notification.createMany({
      data: users.map((u) => ({ userId: u.id, audience: NotificationAudience.ADMIN, title, body })),
    });
  }

  async listMine(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async unreadCount(userId: string) {
    const count = await this.prisma.notification.count({ where: { userId, readAt: null } });
    return { count };
  }

  async markAllRead(userId: string) {
    await this.prisma.notification.updateMany({
      where: { userId, readAt: null },
      data: { readAt: new Date() },
    });
    return { success: true };
  }
}
