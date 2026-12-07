import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class SupportService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  async createTicket(data: {
    name: string;
    email?: string;
    phone?: string;
    subject: string;
    message: string;
  }) {
    const ticket = await this.prisma.supportTicket.create({
      data: {
        name: data.name,
        email: data.email,
        phone: data.phone,
        subject: data.subject,
        message: data.message,
      },
    });
    await this.notifications.pushRole(
      'ADMIN',
      'New support request',
      `${data.name}: ${data.subject}`,
    );
    return {
      success: true,
      ticketId: ticket.id,
      message: 'Thanks — the SipCircle team will reply within one working day.',
    };
  }
}
