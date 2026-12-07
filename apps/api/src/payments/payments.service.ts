import { BadGatewayException, ConflictException, NotFoundException, Injectable, Logger } from '@nestjs/common';
import { PaymentStatus, SubscriptionStatus } from '@prisma/client';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { audit } from '../common/audit';

interface Checkout {
  provider: string;
  orderId: string;
  amountPaise: number;
  currency: 'INR';
  keyId?: string;
  notes?: Record<string, string>;
}

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
  ) {}

  get provider() {
    return process.env.PAYMENT_PROVIDER === 'razorpay' ? 'razorpay' : 'mock';
  }

  async createOrder(payment: { id: string; amountPaise: number; userId: string }) {
    if (this.provider === 'razorpay') return this.createRazorpayOrder(payment);
    return {
      provider: 'mock',
      orderId: `mock_order_${payment.id}`,
      amountPaise: payment.amountPaise,
      currency: 'INR' as const,
      notes: { paymentId: payment.id },
    } satisfies Checkout;
  }

  private async createRazorpayOrder(payment: { id: string; amountPaise: number }) {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) throw new BadGatewayException('Razorpay is not configured');

    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`,
      },
      body: JSON.stringify({
        amount: payment.amountPaise,
        currency: 'INR',
        receipt: payment.id,
        notes: { paymentId: payment.id },
      }),
    });
    if (!res.ok) {
      this.logger.error(`Razorpay order failed: ${res.status} ${await res.text()}`);
      throw new BadGatewayException('Payment provider unavailable. Try again.');
    }
    const order = (await res.json()) as { id: string; amount: number };
    return {
      provider: 'razorpay',
      orderId: order.id,
      amountPaise: order.amount,
      currency: 'INR' as const,
      keyId,
      notes: { paymentId: payment.id },
    } satisfies Checkout;
  }

  /** Dev-only capture for the mock provider. Disabled in production. */
  async completeMockPayment(userId: string, paymentId: string) {
    if (this.provider !== 'mock' || process.env.NODE_ENV === 'production') {
      throw new ConflictException('Mock payments are not available');
    }
    const payment = await this.prisma.payment.findFirst({
      where: { id: paymentId, userId, provider: 'mock' },
    });
    if (!payment) throw new NotFoundException('Payment not found');

    const result = await this.activateFromPayment(payment.id, `mock_pay_${randomBytes(8).toString('hex')}`);
    return { ...result, paymentStatus: 'PAID' };
  }

  /**
   * Idempotently mark payment PAID, activate the subscription and grant credits.
   * Safe to call multiple times (webhook retries, duplicate captures).
   */
  async activateFromPayment(paymentId: string, providerPaymentId: string) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: { subscription: { include: { plan: true } }, plan: true },
      });
      if (!payment) throw new NotFoundException('Payment not found');
      if (!payment.subscription) throw new ConflictException('Payment is not linked to a subscription');

      if (payment.status === PaymentStatus.PAID) {
        return {
          alreadyProcessed: true,
          subscription: payment.subscription,
          paymentId: payment.id,
        };
      }
      if (payment.status === PaymentStatus.REFUNDED) throw new ConflictException('Payment was refunded');

      const sub = payment.subscription;
      const plan = payment.plan ?? sub.plan;
      const now = new Date();
      const endsAt = new Date(now.getTime() + plan.validityDays * 86_400_000);

      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.PAID,
          providerPaymentId,
          paidAt: now,
          amountPaise: payment.amountPaise,
        },
      });

      const updated = await tx.subscription.update({
        where: { id: sub.id },
        data: {
          status: SubscriptionStatus.ACTIVE,
          startsAt: now,
          endsAt,
          creditsGranted: plan.credits,
          creditsRemaining: plan.credits,
          cancelAtPeriodEnd: false,
          cancelledAt: null,
          cancelReason: null,
        },
      });

      await tx.creditTransaction.create({
        data: {
          subscriptionId: sub.id,
          userId: sub.userId,
          type: 'GRANT',
          credits: plan.credits,
          balanceAfter: plan.credits,
          referenceType: 'PAYMENT',
          referenceId: payment.id,
          note: `${plan.name} activated`,
        },
      });

      // Cancel other pending attempts for the same customer.
      await tx.subscription.updateMany({
        where: { userId: sub.userId, status: SubscriptionStatus.PENDING, id: { not: sub.id } },
        data: { status: SubscriptionStatus.CANCELLED, cancelReason: 'Superseded by a paid subscription' },
      });

      await tx.notification.create({
        data: {
          userId: sub.userId,
          audience: 'CUSTOMER',
          title: 'Your SipCircle membership is live ☕',
          body: `${plan.credits} coffee credits are ready. They're valid until ${endsAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}.`,
          data: { subscriptionId: sub.id, screen: 'wallet' },
        },
      });

      await audit(tx as unknown as PrismaService, {
        actorId: sub.userId,
        action: 'SUBSCRIPTION_ACTIVATED',
        entity: 'Subscription',
        entityId: sub.id,
        metadata: { paymentId: payment.id, planId: plan.id, credits: plan.credits },
      });

      return { alreadyProcessed: false, subscription: updated, paymentId: payment.id };
    });
  }

  async verifyRazorpayWebhook(rawBody: Buffer, signature: string | undefined, eventIdHeader?: string) {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) throw new ConflictException('Webhook secret is not configured');
    if (!signature) throw new ConflictException('Missing webhook signature');

    const expected = createHmac('sha256', secret).update(rawBody).digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(signature);
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new ConflictException('Invalid webhook signature');
    }

    const body = JSON.parse(rawBody.toString('utf8')) as {
      event: string;
      payload?: { payment?: { entity?: { id: string; order_id?: string; notes?: { paymentId?: string }; status?: string } } };
    };
    const eventId = eventIdHeader ?? `${body.event}:${body.payload?.payment?.entity?.id ?? randomBytes(6).toString('hex')}`;

    const existing = await this.prisma.webhookEvent.findUnique({ where: { eventId } });
    if (existing?.processedAt) return { received: true, duplicate: true };

    await this.prisma.webhookEvent.upsert({
      where: { eventId },
      update: {},
      create: { provider: 'razorpay', eventId, payload: body as object },
    });

    if (body.event === 'payment.captured' && body.payload?.payment?.entity?.notes?.paymentId) {
      await this.activateFromPayment(body.payload.payment.entity.notes.paymentId, body.payload.payment.entity.id);
    }

    await this.prisma.webhookEvent.update({
      where: { eventId },
      data: { processedAt: new Date() },
    });
    return { received: true };
  }

  async listMine(userId: string) {
    return this.prisma.payment.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { plan: { select: { name: true, credits: true } } },
    });
  }

  async refund(paymentId: string, amountPaise: number, reason: string) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.payment.findUnique({
        where: { id: paymentId },
        include: { refunds: true, subscription: true },
      });
      if (!payment) throw new NotFoundException('Payment not found');
      if (payment.status !== PaymentStatus.PAID) throw new ConflictException('Only paid payments can be refunded');

      const already = payment.refunds.reduce((sum, r) => sum + r.amountPaise, 0);
      if (amountPaise <= 0 || already + amountPaise > payment.amountPaise) {
        throw new ConflictException('Refund amount exceeds the refundable balance');
      }

      const refund = await tx.refund.create({
        data: {
          paymentId,
          amountPaise,
          reason,
          status: 'PROCESSING',
        },
      });

      const fullyRefunded = already + amountPaise === payment.amountPaise;
      await tx.payment.update({
        where: { id: paymentId },
        data: { status: fullyRefunded ? PaymentStatus.REFUNDED : PaymentStatus.PARTIALLY_REFUNDED },
      });

      if (fullyRefunded && payment.subscription) {
        const sub = await tx.subscription.update({
          where: { id: payment.subscription.id },
          data: {
            status: SubscriptionStatus.CANCELLED,
            cancelledAt: new Date(),
            cancelReason: `Refund: ${reason}`,
            creditsRemaining: 0,
          },
        });
        if (payment.subscription.creditsRemaining > 0) {
          await tx.creditTransaction.create({
            data: {
              subscriptionId: sub.id,
              userId: sub.userId,
              type: 'REFUND',
              credits: -payment.subscription.creditsRemaining,
              balanceAfter: 0,
              referenceType: 'REFUND',
              referenceId: refund.id,
              note: 'Membership refunded',
            },
          });
        }
      }

      await audit(tx as unknown as PrismaService, {
        action: 'PAYMENT_REFUNDED',
        entity: 'Payment',
        entityId: paymentId,
        metadata: { amountPaise, reason },
      });

      return { refund, fullyRefunded };
    });
  }
}