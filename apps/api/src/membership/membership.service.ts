import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreditTxnType, SubscriptionStatus } from '@prisma/client';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { PaymentsService } from '../payments/payments.service';
import { NotificationsService } from '../notifications/notifications.service';
import { remainingPercent } from '../common/money';
import { audit } from '../common/audit';

@Injectable()
export class MembershipService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly payments: PaymentsService,
    private readonly notifications: NotificationsService,
  ) {}

  async listPlans() {
    return this.prisma.membershipPlan.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async subscribe(userId: string, planId: string, autoRenew: boolean, idempotencyKey?: string) {
    const plan = await this.prisma.membershipPlan.findFirst({ where: { id: planId, isActive: true } });
    if (!plan) throw new NotFoundException('Membership plan not found');

    await this.expireForUser(userId);
    const active = await this.prisma.subscription.findFirst({
      where: { userId, status: SubscriptionStatus.ACTIVE, endsAt: { gt: new Date() } },
    });
    if (active) {
      throw new ConflictException('You already have an active membership. Renew when it ends.');
    }

    const existingPending = await this.prisma.subscription.findFirst({
      where: { userId, status: SubscriptionStatus.PENDING },
      orderBy: { createdAt: 'desc' },
      include: { payments: { where: { status: 'CREATED' } } },
    });
    if (existingPending?.payments[0]) {
      return this.describeCheckout(existingPending.id, existingPending.payments[0].id, plan, autoRenew);
    }

    const key = idempotencyKey ?? `sub_${userId}_${randomBytes(8).toString('hex')}`;

    const subscription = await this.prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.create({
        data: {
          userId,
          planId: plan.id,
          status: SubscriptionStatus.PENDING,
          creditsGranted: plan.credits,
          creditsRemaining: plan.credits,
          autoRenew: autoRenew && plan.autoRenewAllowed,
        },
      });
      await tx.payment.create({
        data: {
          userId,
          subscriptionId: sub.id,
          planId: plan.id,
          provider: this.payments.provider,
          amountPaise: plan.pricePaise,
          status: 'CREATED',
          idempotencyKey: key,
        },
      });
      return sub;
    });

    const payment = await this.prisma.payment.findFirst({
      where: { subscriptionId: subscription.id, status: 'CREATED' },
      orderBy: { createdAt: 'desc' },
    });
    if (!payment) throw new ConflictException('Could not start payment');

    const checkout = await this.payments.createOrder({
      id: payment.id,
      amountPaise: payment.amountPaise,
      userId,
    });
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { providerOrderId: checkout.orderId },
    });

    await audit(this.prisma, {
      actorId: userId,
      action: 'SUBSCRIPTION_STARTED',
      entity: 'Subscription',
      entityId: subscription.id,
      metadata: { planId: plan.id, amountPaise: payment.amountPaise },
    });

    return {
      ...this.describeCheckout(subscription.id, payment.id, plan, autoRenew),
      checkout,
    };
  }

  private describeCheckout(subscriptionId: string, paymentId: string, plan: { pricePaise: number; credits: number; validityDays: number }, autoRenew: boolean) {
    return {
      subscriptionId,
      paymentId,
      amountPaise: plan.pricePaise,
      credits: plan.credits,
      validityDays: plan.validityDays,
      autoRenew,
      message: 'Complete payment to activate your membership.',
    };
  }

  async getMine(userId: string) {
    await this.expireForUser(userId);
    const subscription = await this.prisma.subscription.findFirst({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { plan: true },
    });

    const [txns, redemptions, payments, agg] = await Promise.all([
      this.prisma.creditTransaction.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 30,
      }),
      this.prisma.redemption.findMany({
        where: { userId },
        orderBy: { redeemedAt: 'desc' },
        take: 10,
        include: { cafe: { select: { name: true, slug: true, locality: true } }, menuItem: { select: { name: true } } },
      }),
      this.prisma.payment.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { plan: { select: { name: true } } },
      }),
      this.prisma.creditTransaction.groupBy({
        by: ['type'],
        where: { userId },
        _sum: { credits: true },
      }),
    ]);

    const byType = (type: CreditTxnType) => Math.abs(agg.find((a) => a.type === type)?._sum.credits ?? 0);
    const granted = byType(CreditTxnType.GRANT);
    const used = byType(CreditTxnType.REDEEM);
    const expired = byType(CreditTxnType.EXPIRE);
    const daysLeft = subscription?.endsAt
      ? Math.max(0, Math.ceil((subscription.endsAt.getTime() - Date.now()) / 86_400_000))
      : 0;

    return {
      subscription: subscription
        ? {
            ...subscription,
            daysLeft,
            percentRemaining: remainingPercent(subscription.creditsRemaining, subscription.creditsGranted),
            isActive: subscription.status === SubscriptionStatus.ACTIVE && daysLeft > 0,
          }
        : null,
      wallet: {
        available: subscription?.status === SubscriptionStatus.ACTIVE ? subscription.creditsRemaining : 0,
        granted,
        used,
        expired,
        totalRedemptions: redemptions.length,
      },
      transactions: txns,
      redemptions,
      payments,
      plans: await this.listPlans(),
    };
  }

  async cancel(userId: string, reason?: string) {
    const sub = await this.prisma.subscription.findFirst({
      where: { userId, status: SubscriptionStatus.ACTIVE, endsAt: { gt: new Date() } },
    });
    if (!sub) throw new NotFoundException('No active membership found');
    if (sub.cancelAtPeriodEnd) throw new ConflictException('Membership is already set to cancel');

    const updated = await this.prisma.subscription.update({
      where: { id: sub.id },
      data: {
        autoRenew: false,
        cancelAtPeriodEnd: true,
        cancelledAt: new Date(),
        cancelReason: reason ?? 'Cancelled by member',
      },
    });
    await this.notifications.push({
      userId,
      title: 'Membership cancellation scheduled',
      body: `You can keep sipping until ${sub.endsAt?.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}. No further payments will be taken.`,
      data: { screen: 'wallet' },
    });
    return {
      subscription: updated,
      message: 'Your membership will end on the current expiry date. Credits stay usable until then.',
    };
  }

  async setAutoRenew(userId: string, enabled: boolean) {
    const sub = await this.prisma.subscription.findFirst({
      where: { userId, status: SubscriptionStatus.ACTIVE },
      include: { plan: true },
    });
    if (!sub) throw new NotFoundException('No active membership');
    if (enabled && !sub.plan.autoRenewAllowed) throw new BadRequestException('Auto-renew is not available on this plan');
    return this.prisma.subscription.update({ where: { id: sub.id }, data: { autoRenew: enabled } });
  }

  /** Lazily expire memberships whose period has ended. Safe to run often. */
  async expireForUser(userId: string) {
    const stale = await this.prisma.subscription.findMany({
      where: { userId, status: SubscriptionStatus.ACTIVE, endsAt: { lte: new Date() } },
    });
    for (const sub of stale) {
      await this.prisma.$transaction([
        this.prisma.subscription.update({
          where: { id: sub.id },
          data: { status: SubscriptionStatus.EXPIRED, creditsRemaining: 0, autoRenew: false },
        }),
        ...(sub.creditsRemaining > 0
          ? [
              this.prisma.creditTransaction.create({
                data: {
                  subscriptionId: sub.id,
                  userId,
                  type: CreditTxnType.EXPIRE,
                  credits: -sub.creditsRemaining,
                  balanceAfter: 0,
                  note: 'Membership period ended',
                },
              }),
            ]
          : []),
      ]);
    }
    return stale.length;
  }
}
