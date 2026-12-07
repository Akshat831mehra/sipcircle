import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ReviewsService {
  constructor(private readonly prisma: PrismaService) {}

  async list(cafeId: string) {
    return this.prisma.review.findMany({
      where: { cafeId, isVisible: true },
      orderBy: { createdAt: 'desc' },
      take: 30,
      include: { user: { select: { name: true, avatarUrl: true } } },
    });
  }

  async create(userId: string, cafeId: string, rating: number, comment?: string) {
    const visited = await this.prisma.redemption.findFirst({
      where: { userId, cafeId, status: 'CONFIRMED' },
      select: { id: true },
    });
    if (!visited) {
      throw new ForbiddenException('You can review a café after redeeming a coffee there');
    }
    const existing = await this.prisma.review.findUnique({
      where: { userId_cafeId: { userId, cafeId } },
    });
    if (existing) throw new ConflictException('You have already reviewed this café');

    const review = await this.prisma.$transaction(async (tx) => {
      const created = await tx.review.create({ data: { userId, cafeId, rating, comment } });
      const agg = await tx.review.aggregate({
        where: { cafeId, isVisible: true },
        _avg: { rating: true },
        _count: { _all: true },
      });
      await tx.cafe.update({
        where: { id: cafeId },
        data: { ratingAvg: agg._avg.rating ?? 0, ratingCount: agg._count._all },
      });
      return created;
    });
    return review;
  }
}
