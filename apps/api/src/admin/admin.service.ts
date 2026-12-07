import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CafeStatus, PaymentStatus, Prisma, Role, SettlementStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { commissionOn } from '../common/money';
import { addDays, istDateKey, startOfIstMonth } from '../common/jaipur';
import { audit } from '../common/audit';
import { CacheService } from '../cache/cache.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly cache: CacheService,
  ) {}

  async overview() {
    const monthStart = startOfIstMonth();
    const dayStart = new Date(new Date().setHours(0, 0, 0, 0));

    const [
      customerCount,
      activeSubs,
      cafeCount,
      pendingCafes,
      redemptionsToday,
      redemptionsMonth,
      revenueMonth,
      pendingSettlementAgg,
      paidSettlementAgg,
      recentPayments,
      pendingCafeRows,
      activePlans,
      openTickets,
    ] = await Promise.all([
      this.prisma.user.count({ where: { roles: { has: Role.CUSTOMER } } }),
      this.prisma.subscription.count({ where: { status: 'ACTIVE', endsAt: { gt: new Date() } } }),
      this.prisma.cafe.count({ where: { status: 'APPROVED' } }),
      this.prisma.cafe.count({ where: { status: 'PENDING' } }),
      this.prisma.redemption.count({ where: { redeemedAt: { gte: dayStart }, status: 'CONFIRMED' } }),
      this.prisma.redemption.count({ where: { redeemedAt: { gte: monthStart }, status: 'CONFIRMED' } }),
      this.prisma.payment.aggregate({
        where: { status: PaymentStatus.PAID, paidAt: { gte: monthStart } },
        _sum: { amountPaise: true },
      }),
      this.prisma.settlement.aggregate({
        where: { status: { not: SettlementStatus.PAID } },
        _sum: { netPayoutPaise: true },
        _count: { _all: true },
      }),
      this.prisma.settlement.aggregate({
        where: { status: SettlementStatus.PAID },
        _sum: { netPayoutPaise: true },
      }),
      this.prisma.payment.findMany({
        orderBy: { createdAt: 'desc' },
        take: 6,
        include: { user: { select: { name: true, phone: true } }, plan: { select: { name: true } } },
      }),
      this.prisma.cafe.findMany({
        where: { status: 'PENDING' },
        orderBy: { createdAt: 'asc' },
        take: 6,
        include: { owner: { select: { name: true, email: true, phone: true } } },
      }),
      this.prisma.subscription.findMany({
        where: { status: 'ACTIVE', endsAt: { gt: new Date() } },
        select: { planId: true, plan: { select: { pricePaise: true } } },
      }),
      this.prisma.supportTicket.count({ where: { status: 'OPEN' } }),
    ]);

    const mrrPaise = activePlans.reduce((sum, s) => sum + s.plan.pricePaise, 0);
    const planMix = new Map<string, number>();
    for (const s of activePlans) planMix.set(s.planId, (planMix.get(s.planId) ?? 0) + 1);
    const planIds = [...planMix.keys()];
    const plans = await this.prisma.membershipPlan.findMany({
      where: { id: { in: planIds } },
      select: { id: true, name: true },
    });

    return {
      metrics: {
        customers: customerCount,
        activeSubscribers: activeSubs,
        cafeCount,
        pendingCafes,
        redemptionsToday,
        redemptionsThisMonth: redemptionsMonth,
        subscriptionRevenueThisMonthPaise: revenueMonth._sum.amountPaise ?? 0,
        mrrPaise,
        pendingSettlementsPaise: pendingSettlementAgg._sum.netPayoutPaise ?? 0,
        pendingSettlementCount: pendingSettlementAgg._count._all,
        paidOutPaise: paidSettlementAgg._sum.netPayoutPaise ?? 0,
        openTickets,
        conversionPct: customerCount ? Math.round((activeSubs / customerCount) * 1000) / 10 : 0,
      },
      planMix: [...planMix.entries()].map(([id, count]) => ({
        name: plans.find((p) => p.id === id)?.name ?? 'Plan',
        count,
      })),
      recentPayments: recentPayments.map((p) => ({
        id: p.id,
        customer: p.user.name,
        phone: p.user.phone,
        plan: p.plan?.name,
        amountPaise: p.amountPaise,
        status: p.status,
        createdAt: p.createdAt,
      })),
      pendingCafes: pendingCafeRows,
    };
  }

  async cafes(status?: string, q?: string) {
    return this.prisma.cafe.findMany({
      where: {
        ...(status ? { status: status as CafeStatus } : {}),
        ...(q
          ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { locality: { contains: q, mode: 'insensitive' } }] }
          : {}),
      },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: {
        owner: { select: { id: true, name: true, email: true, phone: true } },
        _count: { select: { redemptions: true, menuItems: true, settlements: true } },
        documents: true,
      },
    });
  }

  async updateCafe(
    adminId: string,
    cafeId: string,
    data: { status?: CafeStatus; commissionBps?: number; defaultReimbursementPaise?: number; isFeatured?: boolean; notes?: string },
  ) {
    const cafe = await this.prisma.cafe.findUnique({ where: { id: cafeId }, include: { owner: true } });
    if (!cafe) throw new NotFoundException('Café not found');
    if (
      data.defaultReimbursementPaise != null &&
      (data.defaultReimbursementPaise < 2000 || data.defaultReimbursementPaise > 50000)
    ) {
      throw new BadRequestException('Reimbursement must be between ₹20 and ₹500 per redemption');
    }
    if (data.commissionBps != null && (data.commissionBps < 0 || data.commissionBps > 3000)) {
      throw new BadRequestException('Commission must be between 0% and 30%');
    }

    const updated = await this.prisma.cafe.update({
      where: { id: cafeId },
      data: {
        ...(data.status ? { status: data.status } : {}),
        ...(data.commissionBps != null ? { commissionBps: data.commissionBps } : {}),
        ...(data.defaultReimbursementPaise != null
          ? { defaultReimbursementPaise: data.defaultReimbursementPaise }
          : {}),
        ...(data.isFeatured != null ? { isFeatured: data.isFeatured } : {}),
        ...(data.status === 'APPROVED' ? { approvedAt: new Date() } : {}),
      },
    });

    if (data.status && data.status !== cafe.status) {
      await this.notifications.push({
        userId: cafe.ownerId,
        audience: 'CAFE',
        title:
          data.status === 'APPROVED'
            ? 'Your café is live on SipCircle 🎉'
            : `Café status changed to ${data.status.toLowerCase()}`,
        body:
          data.status === 'APPROVED'
            ? 'Members can now discover and redeem coffee at your café. Open your dashboard to finish your menu.'
            : data.notes ?? 'Contact the SipCircle team for details.',
      });
    }

    await audit(this.prisma, {
      actorId: adminId,
      actorRole: 'ADMIN',
      action: 'CAFE_UPDATED',
      entity: 'Cafe',
      entityId: cafeId,
      metadata: data,
    });
    await this.cache.invalidate('cafes:');
    await this.cache.invalidate('home:');
    return updated;
  }

  async plans() {
    return this.prisma.membershipPlan.findMany({ orderBy: { sortOrder: 'asc' } });
  }

  async createPlan(data: {
    name: string;
    slug: string;
    tagline?: string;
    pricePaise: number;
    credits: number;
    validityDays: number;
    features?: string[];
    isActive?: boolean;
    autoRenewAllowed?: boolean;
    sortOrder?: number;
  }) {
    const slug = data.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
    const exists = await this.prisma.membershipPlan.findUnique({ where: { slug } });
    if (exists) throw new ConflictException('A plan with this slug already exists');
    const plan = await this.prisma.membershipPlan.create({ data: { ...data, slug } });
    await this.cache.invalidate('home:');
    return plan;
  }

  async updatePlan(id: string, data: Partial<{
    name: string;
    tagline: string;
    pricePaise: number;
    credits: number;
    validityDays: number;
    features: string[];
    isActive: boolean;
    autoRenewAllowed: boolean;
    sortOrder: number;
  }>) {
    const plan = await this.prisma.membershipPlan.findUnique({ where: { id } });
    if (!plan) throw new NotFoundException('Plan not found');
    const updated = await this.prisma.membershipPlan.update({ where: { id }, data });
    await this.cache.invalidate('home:');
    return updated;
  }

  async customers(q?: string, page = 1) {
    const limit = 25;
    const where = {
      roles: { has: Role.CUSTOMER },
      ...(q
        ? { OR: [{ name: { contains: q, mode: 'insensitive' } }, { phone: { contains: q } }, { email: { contains: q, mode: 'insensitive' } }] }
        : {}),
    } satisfies Prisma.UserWhereInput;
    const [rows, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        select: {
          id: true,
          name: true,
          phone: true,
          email: true,
          createdAt: true,
          profile: { select: { locality: true, city: true } },
          subscriptions: {
            orderBy: { createdAt: 'desc' },
            take: 1,
            include: { plan: { select: { name: true } } },
          },
          _count: { select: { redemptions: true, payments: true } },
        },
      }),
      this.prisma.user.count({ where }),
    ]);
    return { items: rows, total, page, limit };
  }

  async payments(page = 1) {
    const limit = 25;
    const [items, total, totals] = await Promise.all([
      this.prisma.payment.findMany({
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: { select: { name: true, phone: true } },
          plan: { select: { name: true } },
          refunds: true,
        },
      }),
      this.prisma.payment.count(),
      this.prisma.payment.aggregate({ where: { status: 'PAID' }, _sum: { amountPaise: true } }),
    ]);
    return { items, total, page, limit, lifetimeRevenuePaise: totals._sum.amountPaise ?? 0 };
  }

  async settlements() {
    return this.prisma.settlement.findMany({
      orderBy: [{ periodEnd: 'desc' }, { calculatedAt: 'desc' }],
      include: {
        cafe: { select: { id: true, name: true, locality: true, commissionBps: true } },
        payouts: true,
        _count: { select: { redemptions: true } },
      },
    });
  }

  async runSettlements(adminId: string, periodStartInput: string, periodEndInput: string) {
    const periodStart = new Date(periodStartInput);
    const periodEnd = new Date(periodEndInput);
    if (isNaN(periodStart.getTime()) || isNaN(periodEnd.getTime()) || periodStart >= periodEnd) {
      throw new BadRequestException('Provide a valid periodStart and periodEnd');
    }
    if (periodEnd.getTime() - periodStart.getTime() > 45 * 86_400_000) {
      throw new BadRequestException('Settlement windows cannot exceed 45 days');
    }

    const cafes = await this.prisma.cafe.findMany({
      where: { redemptions: { some: { status: 'CONFIRMED', settlementId: null, redeemedAt: { gte: periodStart, lt: periodEnd } } } },
    });

    const created: { cafeId: string; netPayoutPaise: number; id: string }[] = [];
    for (const cafe of cafes) {
      const redemptions = await this.prisma.redemption.findMany({
        where: {
          cafeId: cafe.id,
          status: 'CONFIRMED',
          settlementId: null,
          redeemedAt: { gte: periodStart, lt: periodEnd },
        },
        select: { id: true, reimbursementPaise: true, retailValuePaise: true },
      });
      if (!redemptions.length) continue;
      const gross = redemptions.reduce((s, r) => s + r.reimbursementPaise, 0);
      const commission = commissionOn(gross, cafe.commissionBps);
      const net = gross - commission;

      const settlement = await this.prisma.$transaction(async (tx) => {
        const s = await tx.settlement.create({
          data: {
            cafeId: cafe.id,
            periodStart,
            periodEnd,
            redemptionCount: redemptions.length,
            grossReimbursementPaise: gross,
            commissionPaise: commission,
            adjustmentsPaise: 0,
            netPayoutPaise: net,
            status: 'DRAFT',
          },
        });
        const linked = await tx.redemption.updateMany({
          where: { id: { in: redemptions.map((r) => r.id) }, settlementId: null },
          data: { settlementId: s.id },
        });
        if (linked.count !== redemptions.length) throw new ConflictException('Some redemptions changed while settling. Retry.');
        return s;
      });

      await this.notifications.push({
        userId: cafe.ownerId,
        audience: 'CAFE',
        title: 'New settlement ready',
        body: `Your payout for ${redemptions.length} redemptions is ready: ${(net / 100).toFixed(2)}. Review it in settlements.`,
        data: { settlementId: settlement.id },
      });
      created.push({ cafeId: cafe.id, netPayoutPaise: net, id: settlement.id });
    }

    await audit(this.prisma, {
      actorId: adminId,
      action: 'SETTLEMENTS_RUN',
      entity: 'Settlement',
      metadata: { periodStart, periodEnd, created: created.length },
    });
    return { created: created.length, settlements: created };
  }

  async updateSettlement(adminId: string, id: string, data: { adjustmentsPaise?: number; status?: SettlementStatus; notes?: string }) {
    const s = await this.prisma.settlement.findUnique({ where: { id }, include: { cafe: true } });
    if (!s) throw new NotFoundException('Settlement not found');
    if (s.status === 'PAID') throw new ConflictException('Paid settlements are immutable');

    const adjustments = data.adjustmentsPaise ?? s.adjustmentsPaise;
    const net = s.grossReimbursementPaise - s.commissionPaise + adjustments;
    if (net < 0) throw new BadRequestException('Adjustments cannot make the payout negative');

    const updated = await this.prisma.settlement.update({
      where: { id },
      data: {
        adjustmentsPaise: adjustments,
        netPayoutPaise: net,
        notes: data.notes ?? s.notes,
        ...(data.status ? { status: data.status, approvedAt: data.status === 'APPROVED' ? new Date() : s.approvedAt } : {}),
      },
    });
    await audit(this.prisma, { actorId: adminId, action: 'SETTLEMENT_UPDATED', entity: 'Settlement', entityId: id, metadata: data });
    return updated;
  }

  async paySettlement(adminId: string, id: string, utr: string) {
    const s = await this.prisma.settlement.findUnique({ where: { id }, include: { cafe: true } });
    if (!s) throw new NotFoundException('Settlement not found');
    if (s.status === 'PAID') throw new ConflictException('Settlement is already paid');

    const result = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.settlement.update({
        where: { id },
        data: { status: 'PAID', paidAt: new Date(), approvedAt: s.approvedAt ?? new Date() },
      });
      const payout = await tx.payout.create({
        data: {
          cafeId: s.cafeId,
          settlementId: id,
          amountPaise: s.netPayoutPaise,
          status: 'PAID',
          utr,
          initiatedAt: new Date(),
          paidAt: new Date(),
        },
      });
      return { updated, payout };
    });

    await this.notifications.push({
      userId: s.cafe.ownerId,
      audience: 'CAFE',
      title: 'Payout completed',
      body: `₹${(s.netPayoutPaise / 100).toFixed(2)} has been marked paid. UTR: ${utr}.`,
    });
    await audit(this.prisma, { actorId: adminId, action: 'SETTLEMENT_PAID', entity: 'Settlement', entityId: id, metadata: { utr, amountPaise: s.netPayoutPaise } });
    return result;
  }

  async tickets() {
    return this.prisma.supportTicket.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      include: { user: { select: { name: true, phone: true, email: true } } },
    });
  }

  async analytics(days = 30) {
    const since = addDays(new Date(), -days);
    const [users, redemptions, payments, topCafes] = await Promise.all([
      this.prisma.user.findMany({ where: { createdAt: { gte: since } }, select: { createdAt: true } }),
      this.prisma.redemption.findMany({
        where: { status: 'CONFIRMED', redeemedAt: { gte: since } },
        select: { redeemedAt: true, reimbursementPaise: true, userId: true },
      }),
      this.prisma.payment.findMany({
        where: { status: 'PAID', paidAt: { gte: since } },
        select: { paidAt: true, amountPaise: true },
      }),
      this.prisma.redemption.groupBy({
        by: ['cafeId'],
        where: { status: 'CONFIRMED', redeemedAt: { gte: since } },
        _count: { _all: true },
        _sum: { reimbursementPaise: true },
        orderBy: { _count: { cafeId: 'desc' } },
        take: 8,
      }),
    ]);

    const map = new Map<string, { date: string; signups: number; redemptions: number; revenuePaise: number }>();
    for (let i = days - 1; i >= 0; i--) {
      const key = istDateKey(addDays(new Date(), -i));
      map.set(key, { date: key, signups: 0, redemptions: 0, revenuePaise: 0 });
    }
    for (const u of users) {
      const row = map.get(istDateKey(u.createdAt));
      if (row) row.signups += 1;
    }
    for (const r of redemptions) {
      const row = map.get(istDateKey(r.redeemedAt));
      if (row) row.redemptions += 1;
    }
    for (const p of payments) {
      if (!p.paidAt) continue;
      const row = map.get(istDateKey(p.paidAt));
      if (row) row.revenuePaise += p.amountPaise;
    }

    const cafes = await this.prisma.cafe.findMany({
      where: { id: { in: topCafes.map((c) => c.cafeId) } },
      select: { id: true, name: true, locality: true },
    });

    return {
      series: [...map.values()],
      totalSignups: users.length,
      totalRedemptions: redemptions.length,
      totalRevenuePaise: payments.reduce((s, p) => s + p.amountPaise, 0),
      partnerCafePayoutPaise: redemptions.reduce((s, r) => s + r.reimbursementPaise, 0),
      uniqueRedeemers: new Set(redemptions.map((r) => r.userId)).size,
      topCafes: topCafes.map((c) => ({
        id: c.cafeId,
        name: cafes.find((x) => x.id === c.cafeId)?.name ?? 'Café',
        locality: cafes.find((x) => x.id === c.cafeId)?.locality ?? '',
        redemptions: c._count._all,
        payoutPaise: c._sum.reimbursementPaise ?? 0,
      })),
    };
  }

  async offers() {
    return this.prisma.offer.findMany({ orderBy: { createdAt: 'desc' }, include: { cafe: { select: { name: true } } } });
  }

  async createOffer(data: {
    title: string;
    description?: string;
    code?: string;
    type?: 'PERCENT' | 'FIXED';
    value: number;
    locality?: string;
    cafeId?: string;
    startsAt?: string;
    endsAt?: string;
    isActive?: boolean;
  }) {
    return this.prisma.offer.create({
      data: {
        title: data.title,
        description: data.description,
        code: data.code,
        type: data.type ?? 'PERCENT',
        value: data.value,
        locality: data.locality,
        cafeId: data.cafeId,
        ...(data.startsAt ? { startsAt: new Date(data.startsAt) } : {}),
        ...(data.endsAt ? { endsAt: new Date(data.endsAt) } : {}),
        isActive: data.isActive ?? true,
      },
    });
  }

  async toggleOffer(id: string, isActive: boolean) {
    return this.prisma.offer.update({ where: { id }, data: { isActive } });
  }

  async auditLogs() {
    return this.prisma.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { actor: { select: { name: true, roles: true } } },
    });
  }
}
