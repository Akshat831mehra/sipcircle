import { Injectable, NotFoundException } from '@nestjs/common';
import { MenuCategory, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CacheService } from '../cache/cache.service';
import { addDays, istDateKey } from '../common/jaipur';

const CARD_INCLUDE = {
  menuItems: {
    where: { isAvailable: true, isMembershipEligible: true },
    orderBy: { sortOrder: 'asc' },
    select: { id: true, name: true, category: true, pricePaise: true, upgradePaise: true, imageUrl: true },
  },
  _count: { select: { redemptions: true, reviews: true } },
} satisfies Prisma.CafeInclude;

@Injectable()
export class CatalogService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: CacheService,
  ) {}

  async listCafes(query: {
    q?: string;
    locality?: string;
    category?: MenuCategory;
    minRating?: number;
    eligibleOnly?: boolean;
    featured?: boolean;
    sort?: 'popular' | 'newest' | 'rating' | 'nearest';
    lat?: number;
    lng?: number;
    page?: number;
    limit?: number;
  }) {
    const page = Math.max(1, query.page ?? 1);
    const limit = Math.min(48, Math.max(1, query.limit ?? 12));
    const cacheKey = `cafes:${JSON.stringify({ ...query, page, limit })}`;
    const cached = await this.cache.getJson<unknown>(cacheKey);
    if (cached) return cached;

    const where: Prisma.CafeWhereInput = { status: 'APPROVED' };
    if (query.locality) where.locality = query.locality;
    if (query.featured) where.isFeatured = true;
    if (query.minRating) where.ratingAvg = { gte: query.minRating };
    if (query.q) {
      where.OR = [
        { name: { contains: query.q, mode: 'insensitive' } },
        { description: { contains: query.q, mode: 'insensitive' } },
        { locality: { contains: query.q, mode: 'insensitive' } },
      ];
    }
    if (query.eligibleOnly !== false) {
      where.menuItems = { some: { isMembershipEligible: true, isAvailable: true } };
    }
    if (query.category) {
      where.menuItems = {
        some: { isMembershipEligible: true, isAvailable: true, category: query.category },
      };
    }

    const orderBy: Prisma.CafeOrderByWithRelationInput[] =
      query.sort === 'newest'
        ? [{ approvedAt: 'desc' }]
        : query.sort === 'rating'
          ? [{ ratingAvg: 'desc' }, { ratingCount: 'desc' }]
          : [{ isFeatured: 'desc' }, { ratingAvg: 'desc' }];

    const [rows, total] = await Promise.all([
      this.prisma.cafe.findMany({
        where,
        include: CARD_INCLUDE,
        orderBy,
        skip: (page - 1) * limit,
        take: query.sort === 'nearest' ? Math.min(200, limit * 8) : limit,
      }),
      this.prisma.cafe.count({ where }),
    ]);

    let items = rows.map((cafe) => this.toCard(cafe));
    if (query.sort === 'nearest' && query.lat != null && query.lng != null) {
      items = items
        .map((cafe) => ({
          ...cafe,
          distanceKm:
            cafe.latitude != null && cafe.longitude != null
              ? haversineKm(query.lat!, query.lng!, cafe.latitude, cafe.longitude)
              : null,
        }))
        .sort((a, b) => (a.distanceKm ?? 999) - (b.distanceKm ?? 999))
        .slice(0, limit);
    }

    const result = { items, total, page, limit, hasMore: page * limit < total };
    await this.cache.setJson(cacheKey, result, 30);
    return result;
  }

  async getCafe(slug: string) {
    const cafe = await this.prisma.cafe.findFirst({
      where: { slug, status: 'APPROVED' },
      include: {
        menuItems: { orderBy: [{ category: 'asc' }, { sortOrder: 'asc' }] },
        reviews: {
          where: { isVisible: true },
          orderBy: { createdAt: 'desc' },
          take: 12,
          include: { user: { select: { name: true, avatarUrl: true } } },
        },
        offers: { where: { isActive: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] } },
        _count: { select: { redemptions: true } },
      },
    });
    if (!cafe) throw new NotFoundException('Café not found');

    const eligible = cafe.menuItems.filter((m) => m.isMembershipEligible && m.isAvailable);
    const grouped = Object.values(MenuCategory).map((category) => ({
      category,
      items: cafe.menuItems.filter((m) => m.category === category),
    }));
    return {
      ...cafe,
      menu: grouped.filter((g) => g.items.length),
      eligibleDrinkCount: eligible.length,
      cheapestRetailPaise: eligible.length ? Math.min(...eligible.map((e) => e.pricePaise)) : null,
    };
  }

  async localities() {
    const rows = await this.prisma.cafe.groupBy({
      by: ['locality'],
      where: { status: 'APPROVED' },
      _count: { _all: true },
    });
    return rows.map((r) => ({ locality: r.locality, cafeCount: r._count._all }));
  }

  async home() {
    const cached = await this.cache.getJson<unknown>('home:v1');
    if (cached) return cached;

    const since = addDays(new Date(), -30);
    const [featured, newest, plans, localities, offers, cafeCount, memberCount, redemptionCount, top] =
      await Promise.all([
        this.prisma.cafe.findMany({
          where: { status: 'APPROVED', isFeatured: true },
          include: CARD_INCLUDE,
          orderBy: { ratingAvg: 'desc' },
          take: 6,
        }),
        this.prisma.cafe.findMany({
          where: { status: 'APPROVED' },
          include: CARD_INCLUDE,
          orderBy: { approvedAt: 'desc' },
          take: 6,
        }),
        this.prisma.membershipPlan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
        this.localities(),
        this.prisma.offer.findMany({
          where: { isActive: true, OR: [{ endsAt: null }, { endsAt: { gt: new Date() } }] },
          take: 4,
          orderBy: { createdAt: 'desc' },
        }),
        this.prisma.cafe.count({ where: { status: 'APPROVED' } }),
        this.prisma.user.count({ where: { roles: { has: 'CUSTOMER' } } }),
        this.prisma.redemption.count({ where: { redeemedAt: { gte: since }, status: 'CONFIRMED' } }),
        this.prisma.cafe.findMany({
          where: { status: 'APPROVED' },
          include: CARD_INCLUDE,
          orderBy: { redemptions: { _count: 'desc' } },
          take: 6,
        }),
      ]);

    const result = {
      featured: featured.map((c) => this.toCard(c)),
      trending: top.map((c) => this.toCard(c)),
      newest: newest.map((c) => this.toCard(c)),
      plans,
      localities,
      offers,
      stats: { cafeCount, memberCount, redemptionCount },
      generatedAt: new Date().toISOString(),
    };
    await this.cache.setJson('home:v1', result, 60);
    return result;
  }

  async planBySlug(slug: string) {
    return this.prisma.membershipPlan.findFirst({ where: { slug, isActive: true } });
  }

  async cafeSlugs() {
    const rows = await this.prisma.cafe.findMany({
      where: { status: 'APPROVED' },
      select: { slug: true, updatedAt: true },
    });
    return rows;
  }

  async adminStats() {
    const [cafes, redemptions] = await Promise.all([
      this.prisma.cafe.count({ where: { status: 'APPROVED' } }),
      this.prisma.redemption.count({ where: { status: 'CONFIRMED' } }),
    ]);
    return { cafes, redemptions, updatedAt: istDateKey(new Date()) };
  }

  private toCard(cafe: {
    id: string;
    slug: string;
    name: string;
    tagline: string | null;
    locality: string;
    coverUrl: string | null;
    images: string[];
    ratingAvg: number;
    ratingCount: number;
    isFeatured: boolean;
    latitude: number | null;
    longitude: number | null;
    defaultReimbursementPaise: number;
    menuItems: { id: string; name: string; category: MenuCategory; pricePaise: number; upgradePaise: number; imageUrl: string | null }[];
    _count: { redemptions: number; reviews: number };
  }) {
    const cheapest = cafe.menuItems.length ? Math.min(...cafe.menuItems.map((m) => m.pricePaise)) : null;
    return {
      id: cafe.id,
      slug: cafe.slug,
      name: cafe.name,
      tagline: cafe.tagline,
      locality: cafe.locality,
      coverUrl: cafe.coverUrl ?? cafe.images[0] ?? null,
      ratingAvg: cafe.ratingAvg,
      ratingCount: cafe.ratingCount,
      isFeatured: cafe.isFeatured,
      latitude: cafe.latitude,
      longitude: cafe.longitude,
      eligibleDrinkCount: cafe.menuItems.length,
      cheapestRetailPaise: cheapest,
      sampleDrinks: cafe.menuItems.slice(0, 3),
      redemptionCount: cafe._count.redemptions,
      distanceKm: null as number | null,
    };
  }
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)) * 10) / 10;
}
