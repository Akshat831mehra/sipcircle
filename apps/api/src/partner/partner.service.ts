import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { MenuCategory, Prisma, Role, StaffRole } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';
import { audit } from '../common/audit';
import { addDays, CITY, istDateKey, isJaipurLocality, startOfIstDay, startOfIstMonth } from '../common/jaipur';
import { commissionOn } from '../common/money';
import { maskPhone } from '../common/phone';
import { CacheService } from '../cache/cache.service';

@Injectable()
export class PartnerService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly notifications: NotificationsService,
    private readonly cache: CacheService,
  ) {}

  async ownedCafes(userId: string) {
    return this.prisma.cafe.findMany({
      where: { ownerId: userId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        name: true,
        slug: true,
        status: true,
        locality: true,
        isFeatured: true,
        ratingAvg: true,
        defaultReimbursementPaise: true,
        approvedAt: true,
      },
    });
  }

  async resolveCafe(userId: string, cafeId?: string) {
    const cafes = await this.ownedCafes(userId);
    if (!cafes.length) throw new ForbiddenException('No café is linked to this account');
    if (cafeId) {
      const cafe = cafes.find((c) => c.id === cafeId);
      if (!cafe) throw new ForbiddenException('You do not own this café');
      return cafe;
    }
    return cafes[0];
  }

  async overview(userId: string, cafeId?: string) {
    const cafe = await this.resolveCafe(userId, cafeId);
    const dayStart = startOfIstDay();
    const monthStart = startOfIstMonth();
    const monthAgo = addDays(new Date(), -30);

    const [monthRedemptions, allTimeGroups, settlements, salesAgg, recent, popularGroups] =
      await Promise.all([
        this.prisma.redemption.findMany({
          where: { cafeId: cafe.id, status: 'CONFIRMED', redeemedAt: { gte: monthStart } },
          select: {
            id: true,
            userId: true,
            redeemedAt: true,
            menuItemId: true,
            upgradePaise: true,
            reimbursementPaise: true,
          },
        }),
        this.prisma.redemption.groupBy({
          by: ['userId'],
          where: { cafeId: cafe.id, status: 'CONFIRMED' },
          _count: { _all: true },
        }),
        this.prisma.settlement.findMany({ where: { cafeId: cafe.id }, orderBy: { periodEnd: 'desc' }, take: 6 }),
        this.prisma.cafeSale.aggregate({
          where: { cafeId: cafe.id, createdAt: { gte: monthStart } },
          _sum: { amountPaise: true },
          _count: { _all: true },
        }),
        this.prisma.redemption.findMany({
          where: { cafeId: cafe.id },
          orderBy: { redeemedAt: 'desc' },
          take: 8,
          include: {
            user: { select: { name: true, phone: true } },
            menuItem: { select: { name: true } },
          },
        }),
        this.prisma.redemption.groupBy({
          by: ['menuItemId'],
          where: { cafeId: cafe.id, status: 'CONFIRMED', redeemedAt: { gte: monthAgo } },
          _count: { _all: true },
          orderBy: { _count: { menuItemId: 'desc' } },
          take: 5,
        }),
      ]);

    const todayCount = monthRedemptions.filter((r) => r.redeemedAt >= dayStart).length;
    const uniqueCustomers = new Set(monthRedemptions.map((r) => r.userId)).size;
    const repeatCustomers = allTimeGroups.filter((g) => g._count._all > 1).length;
    const oneTimeCustomers = allTimeGroups.filter((g) => g._count._all === 1).length;
    const pendingSettlements = settlements
      .filter((s) => s.status !== 'PAID')
      .reduce((sum, s) => sum + s.netPayoutPaise, 0);
    const completedPayouts = settlements
      .filter((s) => s.status === 'PAID')
      .reduce((sum, s) => sum + s.netPayoutPaise, 0);

    const itemIds = popularGroups.map((p) => p.menuItemId);
    const items = await this.prisma.menuItem.findMany({
      where: { id: { in: itemIds } },
      select: { id: true, name: true },
    });

    return {
      cafe,
      metrics: {
        redemptionsToday: todayCount,
        redemptionsThisMonth: monthRedemptions.length,
        memberVisits30d: monthRedemptions.length,
        uniqueCustomers,
        repeatCustomers,
        newCustomers: oneTimeCustomers,
        repeatRatePct: uniqueCustomers ? Math.round((repeatCustomers / uniqueCustomers) * 100) : 0,
        premiumUpgradePaise: monthRedemptions.reduce((s, r) => s + r.upgradePaise, 0),
        additionalSalesPaise: salesAgg._sum.amountPaise ?? 0,
        additionalSalesCount: salesAgg._count._all,
        pendingSettlementsPaise: pendingSettlements,
        completedPayoutsPaise: completedPayouts,
        payoutAccruedPaise: monthRedemptions.reduce((s, r) => s + r.reimbursementPaise, 0),
      },
      popularDrinks: popularGroups.map((p) => ({
        name: items.find((i) => i.id === p.menuItemId)?.name ?? 'Drink',
        count: p._count._all,
      })),
      settlements,
      recentRedemptions: recent.map((r) => ({
        id: r.id,
        publicId: r.publicId,
        customerName: r.user.name,
        customerPhone: r.user.phone ? maskPhone(r.user.phone) : null,
        drink: r.menuItem.name,
        redeemedAt: r.redeemedAt,
        reimbursementPaise: r.reimbursementPaise,
      })),
    };
  }

  async analytics(userId: string, cafeId?: string, days = 30) {
    const cafe = await this.resolveCafe(userId, cafeId);
    const since = addDays(new Date(), -days);
    const [redemptions, sales] = await Promise.all([
      this.prisma.redemption.findMany({
        where: { cafeId: cafe.id, status: 'CONFIRMED', redeemedAt: { gte: since } },
        select: { redeemedAt: true, userId: true, menuItemId: true, reimbursementPaise: true, upgradePaise: true },
      }),
      this.prisma.cafeSale.findMany({
        where: { cafeId: cafe.id, createdAt: { gte: since } },
        select: { createdAt: true, amountPaise: true },
      }),
    ]);

    const map = new Map<
      string,
      { date: string; redemptions: number; members: Set<string>; payoutPaise: number; additionalSalesPaise: number }
    >();
    for (let i = days - 1; i >= 0; i--) {
      const key = istDateKey(addDays(new Date(), -i));
      map.set(key, { date: key, redemptions: 0, members: new Set(), payoutPaise: 0, additionalSalesPaise: 0 });
    }
    for (const r of redemptions) {
      const row = map.get(istDateKey(r.redeemedAt));
      if (!row) continue;
      row.redemptions += 1;
      row.members.add(r.userId);
      row.payoutPaise += r.reimbursementPaise;
    }
    for (const s of sales) {
      const row = map.get(istDateKey(s.createdAt));
      if (row) row.additionalSalesPaise += s.amountPaise;
    }

    const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const byDay = new Array(7).fill(0);
    const byHour = new Array(24).fill(0);
    const customers = new Map<string, number>();
    const itemCounts = new Map<string, number>();
    for (const r of redemptions) {
      const ist = new Date(r.redeemedAt.getTime() + 330 * 60_000);
      byDay[ist.getUTCDay()] += 1;
      byHour[ist.getUTCHours()] += 1;
      customers.set(r.userId, (customers.get(r.userId) ?? 0) + 1);
      itemCounts.set(r.menuItemId, (itemCounts.get(r.menuItemId) ?? 0) + 1);
    }
    const items = await this.prisma.menuItem.findMany({
      where: { id: { in: [...itemCounts.keys()] } },
      select: { id: true, name: true },
    });

    const uniqueCustomers = customers.size;
    const returning = [...customers.values()].filter((c) => c > 1).length;
    const series = [...map.values()].map((row) => ({
      date: row.date,
      redemptions: row.redemptions,
      members: row.members.size,
      payoutPaise: row.payoutPaise,
      additionalSalesPaise: row.additionalSalesPaise,
    }));

    return {
      cafe,
      series,
      totalRedemptions: redemptions.length,
      uniqueCustomers,
      returningCustomers: returning,
      repeatRatePct: uniqueCustomers ? Math.round((returning / uniqueCustomers) * 100) : 0,
      busiestDay: redemptions.length ? dayNames[byDay.indexOf(Math.max(...byDay))] : '—',
      busiestHour: redemptions.length ? `${byHour.indexOf(Math.max(...byHour))}:00–${byHour.indexOf(Math.max(...byHour)) + 1}:00` : '—',
      hourCounts: byHour,
      topDrinks: [...itemCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([id, count]) => ({ name: items.find((i) => i.id === id)?.name ?? 'Drink', count })),
      upgradeRevenuePaise: redemptions.reduce((s, r) => s + r.upgradePaise, 0),
    };
  }

  async updateCafe(userId: string, cafeId: string, data: Record<string, unknown>) {
    const cafe = await this.resolveCafe(userId, cafeId);
    const allowed = [
      'name',
      'tagline',
      'description',
      'address',
      'landmark',
      'phone',
      'instagram',
      'latitude',
      'longitude',
      'openingHours',
      'images',
      'amenities',
      'coverUrl',
    ];
    const patch: Record<string, unknown> = {};
    for (const key of allowed) if (key in data) patch[key] = data[key];
    if (!Object.keys(patch).length) throw new BadRequestException('No editable fields provided');

    const updated = await this.prisma.cafe.update({ where: { id: cafe.id }, data: patch });
    await this.cache.invalidate('cafes:');
    await this.cache.invalidate('home:');
    return updated;
  }

  async menuItems(userId: string, cafeId?: string) {
    const cafe = await this.resolveCafe(userId, cafeId);
    return this.prisma.menuItem.findMany({
      where: { cafeId: cafe.id },
      orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }],
    });
  }

  async createMenuItem(
    userId: string,
    cafeId: string | undefined,
    data: {
      name: string;
      description?: string;
      category: MenuCategory;
      pricePaise: number;
      imageUrl?: string;
      isAvailable?: boolean;
      isMembershipEligible?: boolean;
      upgradePaise?: number;
      tags?: string[];
      sortOrder?: number;
    },
  ) {
    const cafe = await this.resolveCafe(userId, cafeId);
    const item = await this.prisma.menuItem.create({
      data: {
        cafeId: cafe.id,
        name: data.name,
        description: data.description,
        category: data.category,
        pricePaise: data.pricePaise,
        imageUrl: data.imageUrl,
        isAvailable: data.isAvailable ?? true,
        isMembershipEligible: data.isMembershipEligible ?? false,
        upgradePaise: data.upgradePaise ?? 0,
        tags: data.tags ?? [],
        sortOrder: data.sortOrder ?? 0,
      },
    });
    await this.cache.invalidate('cafes:');
    await this.cache.invalidate('home:');
    return item;
  }

  async updateMenuItem(
    userId: string,
    itemId: string,
    data: Partial<{
      name: string;
      description: string;
      category: MenuCategory;
      pricePaise: number;
      imageUrl: string;
      isAvailable: boolean;
      isMembershipEligible: boolean;
      upgradePaise: number;
      tags: string[];
      sortOrder: number;
    }>,
  ) {
    const item = await this.prisma.menuItem.findUnique({ where: { id: itemId }, include: { cafe: true } });
    if (!item) throw new NotFoundException('Menu item not found');
    if (item.cafe.ownerId !== userId) throw new ForbiddenException('You do not own this menu');
    // Reimbursement rates are platform-controlled and deliberately not in this DTO.
    const updated = await this.prisma.menuItem.update({ where: { id: itemId }, data });
    await this.cache.invalidate('cafes:');
    await this.cache.invalidate('home:');
    return updated;
  }

  async deleteMenuItem(userId: string, itemId: string) {
    const item = await this.prisma.menuItem.findUnique({ where: { id: itemId }, include: { cafe: true } });
    if (!item) throw new NotFoundException('Menu item not found');
    if (item.cafe.ownerId !== userId) throw new ForbiddenException('You do not own this menu');
    const used = await this.prisma.redemption.count({ where: { menuItemId: itemId } });
    if (used > 0) {
      const updated = await this.prisma.menuItem.update({
        where: { id: itemId },
        data: { isAvailable: false, isMembershipEligible: false },
      });
      return { archived: true, item: updated, message: 'Item has redemption history, so it was archived instead of deleted.' };
    }
    await this.prisma.menuItem.delete({ where: { id: itemId } });
    await this.cache.invalidate('cafes:');
    return { deleted: true };
  }

  async staff(userId: string, cafeId?: string) {
    const cafe = await this.resolveCafe(userId, cafeId);
    return this.prisma.cafeStaff.findMany({
      where: { cafeId: cafe.id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, lastLoginAt: true, isActive: true } },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async addStaff(
    userId: string,
    cafeId: string | undefined,
    data: { name: string; email: string; password: string; role: StaffRole },
  ) {
    const cafe = await this.resolveCafe(userId, cafeId);
    const email = data.email.toLowerCase().trim();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) throw new ConflictException('This email is already registered');

    const staff = await this.prisma.user.create({
      data: {
        name: data.name,
        email,
        passwordHash: await bcrypt.hash(data.password, 10),
        roles: [Role.CAFE_STAFF],
        staffOf: { create: { cafeId: cafe.id, role: data.role } },
      },
      select: { id: true, name: true, email: true, roles: true },
    });
    await audit(this.prisma, {
      actorId: userId,
      action: 'STAFF_CREATED',
      entity: 'CafeStaff',
      entityId: staff.id,
      metadata: { cafeId: cafe.id, role: data.role },
    });
    return staff;
  }

  async updateStaff(
    userId: string,
    staffId: string,
    data: { role?: StaffRole; isActive?: boolean },
  ) {
    const staff = await this.prisma.cafeStaff.findUnique({
      where: { id: staffId },
      include: { cafe: true, user: true },
    });
    if (!staff) throw new NotFoundException('Staff member not found');
    if (staff.cafe.ownerId !== userId) throw new ForbiddenException('You do not manage this café');

    const updated = await this.prisma.$transaction(async (tx) => {
      const link = await tx.cafeStaff.update({
        where: { id: staffId },
        data: { role: data.role ?? staff.role, isActive: data.isActive ?? staff.isActive },
      });
      await tx.user.update({
        where: { id: staff.userId },
        data: { isActive: data.isActive ?? staff.user.isActive },
      });
      return link;
    });
    return updated;
  }

  async settlements(userId: string, cafeId?: string) {
    const cafe = await this.resolveCafe(userId, cafeId);
    const rows = await this.prisma.settlement.findMany({
      where: { cafeId: cafe.id },
      orderBy: { periodEnd: 'desc' },
      include: { payouts: true },
    });
    return {
      cafe,
      settlements: rows.map((s) => ({
        ...s,
        commissionPct: s.grossReimbursementPaise
          ? Math.round((s.commissionPaise / s.grossReimbursementPaise) * 10000) / 100
          : 0,
        lineItems: {
          grossCafePayoutPaise: s.grossReimbursementPaise,
          platformCommissionPaise: s.commissionPaise,
          adjustmentsPaise: s.adjustmentsPaise,
          netPayoutPaise: s.netPayoutPaise,
        },
      })),
    };
  }

  async recordSale(
    userId: string,
    cafeId: string,
    data: { amountPaise: number; note?: string; menuItemId?: string; redemptionId?: string },
  ) {
    const cafe = await this.resolveCafe(userId, cafeId);
    if (data.amountPaise <= 0 || data.amountPaise > 500_000) {
      throw new BadRequestException('Sale amount must be between ₹1 and ₹5,000');
    }
    const sale = await this.prisma.cafeSale.create({
      data: {
        cafeId: cafe.id,
        amountPaise: data.amountPaise,
        note: data.note,
        menuItemId: data.menuItemId,
        redemptionId: data.redemptionId,
        recordedById: userId,
      },
    });
    return sale;
  }

  async recentSales(userId: string, cafeId?: string) {
    const cafe = await this.resolveCafe(userId, cafeId);
    return this.prisma.cafeSale.findMany({
      where: { cafeId: cafe.id },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async apply(data: {
    ownerName: string;
    email: string;
    phone: string;
    password: string;
    businessName: string;
    locality: string;
    address: string;
    gstNumber?: string;
    instagram?: string;
    description?: string;
    documentUrl?: string;
  }) {
    if (!isJaipurLocality(data.locality)) throw new BadRequestException('Choose a Jaipur locality from the list');
    const email = data.email.toLowerCase().trim();
    const phone = data.phone.replace(/\s|-/g, '');
    const existing = await this.prisma.user.findFirst({
      where: { OR: [{ email }, { phone }] },
    });
    if (existing) throw new ConflictException('An account already exists with this email or phone');

    const slugBase = slugify(data.businessName) || 'cafe';
    let slug = slugBase;
    let attempt = 0;
    while (await this.prisma.cafe.findUnique({ where: { slug } })) {
      attempt += 1;
      slug = `${slugBase}-${attempt}`;
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const owner = await tx.user.create({
        data: {
          name: data.ownerName,
          email,
          phone,
          passwordHash: await bcrypt.hash(data.password, 10),
          roles: [Role.CAFE_OWNER],
        },
      });
      const cafe = await tx.cafe.create({
        data: {
          slug,
          name: data.businessName,
          description: data.description,
          status: 'PENDING',
          ownerId: owner.id,
          locality: data.locality,
          address: data.address,
          phone,
          email,
          gstNumber: data.gstNumber,
          instagram: data.instagram,
          ...(data.documentUrl
            ? {
                documents: {
                  create: { type: 'FSSAI', fileUrl: data.documentUrl, status: 'PENDING' },
                },
              }
            : {}),
        },
      });
      await tx.notification.create({
        data: {
          userId: owner.id,
          audience: 'CAFE',
          title: 'Application received',
          body: `We're reviewing ${data.businessName}. Our team will verify your details and get back within 2 working days.`,
        },
      });
      return { ownerId: owner.id, cafeId: cafe.id, cafeName: cafe.name, locality: cafe.locality };
    });

    await this.notifications.pushRole(
      'ADMIN',
      'New café application',
      `${data.businessName} (${data.locality}) is waiting for verification.`,
    );
    return {
      success: true,
      cafe: result,
      message: 'Application submitted. We review new Jaipur cafés within 2 working days.',
    };
  }

  async dashboardContext(user: { id: string; roles: Role[] }) {
    const cafes = await this.ownedCafes(user.id);
    const staffLinks = await this.prisma.cafeStaff.findMany({
      where: { userId: user.id, isActive: true },
      include: { cafe: { select: { id: true, name: true, status: true, locality: true } } },
    });
    return { cafes, staffAt: staffLinks.map((s) => ({ ...s.cafe, staffRole: s.role })) };
  }

  async scanContext(userId: string) {
    const owned = await this.ownedCafes(userId);
    const staffLinks = await this.prisma.cafeStaff.findMany({
      where: { userId, isActive: true },
      include: { cafe: { select: { id: true, name: true, status: true, locality: true, address: true } } },
    });
    const cafes = [
      ...owned.map((c) => ({ id: c.id, name: c.name, status: c.status, locality: c.locality, role: 'OWNER' })),
      ...staffLinks.map((s) => ({
        id: s.cafe.id,
        name: s.cafe.name,
        status: s.cafe.status,
        locality: s.cafe.locality,
        role: s.role,
      })),
    ];
    return { cafes };
  }

  async scanHistory(userId: string, cafeId: string) {
    const cafe = await this.resolveAnyCafe(userId, cafeId);
    const rows = await this.prisma.redemption.findMany({
      where: { cafeId: cafe.id },
      orderBy: { redeemedAt: 'desc' },
      take: 20,
      include: {
        user: { select: { name: true } },
        menuItem: { select: { name: true } },
        staff: { select: { name: true } },
      },
    });
    return rows.map((r) => ({
      id: r.id,
      publicId: r.publicId,
      customerName: r.user.name,
      drink: r.menuItem.name,
      staffName: r.staff?.name ?? null,
      reimbursedPaise: r.reimbursementPaise,
      redeemedAt: r.redeemedAt,
    }));
  }

  async resolveAnyCafe(userId: string, cafeId: string) {
    const cafe = await this.prisma.cafe.findFirst({
      where: {
        id: cafeId,
        OR: [{ ownerId: userId }, { staff: { some: { userId, isActive: true } } }],
      },
    });
    if (!cafe) throw new ForbiddenException('You do not have access to this café');
    return cafe;
  }

  async recordedSalesTotal(cafeId: string) {
    const agg = await this.prisma.cafeSale.aggregate({
      where: { cafeId },
      _sum: { amountPaise: true },
    });
    return agg._sum.amountPaise ?? 0;
  }
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) +
    (value ? '' : '');
}
