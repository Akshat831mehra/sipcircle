import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { createHmac, randomBytes, randomInt } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MembershipService } from '../membership/membership.service';
import { NotificationsService } from '../notifications/notifications.service';
import { audit } from '../common/audit';
import type { AuthUser } from '../common/jwt-auth.guard';

@Injectable()
export class RedemptionService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membership: MembershipService,
    private readonly notifications: NotificationsService,
  ) {}

  private hashToken(token: string) {
    return createHmac('sha256', process.env.QR_SIGNING_SECRET ?? 'dev-qr-secret').update(token).digest('hex');
  }

  async createIntent(userId: string, cafeId: string, menuItemId: string) {
    await this.membership.expireForUser(userId);

    const subscription = await this.prisma.subscription.findFirst({
      where: {
        userId,
        status: 'ACTIVE',
        endsAt: { gt: new Date() },
        creditsRemaining: { gt: 0 },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (!subscription) {
      throw new ConflictException('No coffee credits available. Renew your membership to keep sipping.');
    }

    const cafe = await this.prisma.cafe.findFirst({
      where: { id: cafeId, status: 'APPROVED' },
      select: { id: true, name: true, slug: true, locality: true, defaultReimbursementPaise: true },
    });
    if (!cafe) throw new NotFoundException('Café is not currently accepting SipCircle members');

    const item = await this.prisma.menuItem.findFirst({
      where: { id: menuItemId, cafeId, isAvailable: true, isMembershipEligible: true },
    });
    if (!item) throw new ConflictException('This drink is not part of the membership at this café');

    const token = randomBytes(32).toString('base64url');
    const ttlSeconds = Number(process.env.REDEMPTION_TOKEN_TTL_SECONDS ?? 120);
    const expiresAt = new Date(Date.now() + ttlSeconds * 1000);
    const shortCode = String(randomInt(1000, 9999));

    await this.prisma.$transaction([
      this.prisma.redemptionToken.updateMany({
        where: { userId, status: 'PENDING' },
        data: { status: 'EXPIRED' },
      }),
      this.prisma.redemptionToken.create({
        data: {
          subscriptionId: subscription.id,
          userId,
          cafeId,
          menuItemId,
          tokenHash: this.hashToken(token),
          shortCode,
          expiresAt,
        },
      }),
    ]);

    return {
      token,
      qrPayload: `sipcircle://redeem/${token}`,
      shortCode,
      expiresAt,
      ttlSeconds,
      creditsRemaining: subscription.creditsRemaining,
      cafe,
      item: {
        id: item.id,
        name: item.name,
        category: item.category,
        pricePaise: item.pricePaise,
        upgradePaise: item.upgradePaise,
      },
      instructions: 'Show this to café staff. The code expires in under two minutes and works once.',
    };
  }

  /**
   * Confirm a redemption as café staff/owner/admin.
   * All validation and the credit deduction happen in one serializable transaction.
   */
  async confirm(staff: AuthUser, tokenInput: string, requestedCafeId?: string) {
    const raw = decodeURIComponent(tokenInput.trim());
    const token = raw.split('/').filter(Boolean).pop() ?? raw;
    if (token.length < 20) throw new NotFoundException('Invalid redemption code');
    const tokenHash = this.hashToken(token);

    const cafeId = await this.resolveCafe(staff, requestedCafeId);

    return this.prisma.$transaction(
      async (tx) => {
        const record = await tx.redemptionToken.findUnique({
          where: { tokenHash },
          include: {
            redemption: true,
            subscription: true,
          },
        });
        if (!record) throw new NotFoundException('Invalid or expired QR code');

        if (record.redemption) {
          const existing = await tx.redemption.findUnique({
            where: { id: record.redemption.id },
            include: {
              cafe: { select: { name: true } },
              menuItem: { select: { name: true } },
              user: { select: { name: true, phone: true } },
            },
          });
          return { duplicate: true, redemption: existing, message: 'This code was already redeemed.' };
        }
        if (record.status !== 'PENDING') throw new ConflictException('This code has already been used');
        if (record.expiresAt < new Date()) {
          await tx.redemptionToken.update({ where: { id: record.id }, data: { status: 'EXPIRED' } });
          throw new ConflictException('This QR code expired. Ask the member to refresh it.');
        }
        if (record.cafeId && record.cafeId !== cafeId) {
          throw new ForbiddenException('This code was generated for a different café');
        }
        if (!record.menuItemId) throw new ConflictException('This code has no drink attached');

        const now = new Date();
        const item = await tx.menuItem.findFirst({
          where: {
            id: record.menuItemId,
            cafeId,
            isAvailable: true,
            isMembershipEligible: true,
          },
        });
        if (!item) throw new ConflictException('This drink is no longer part of the membership');

        const cafe = await tx.cafe.findUnique({ where: { id: cafeId } });
        if (!cafe || cafe.status !== 'APPROVED') throw new ConflictException('Café is not active');

        const deduction = await tx.subscription.updateMany({
          where: {
            id: record.subscriptionId,
            status: 'ACTIVE',
            endsAt: { gt: now },
            creditsRemaining: { gte: 1 },
          },
          data: { creditsRemaining: { decrement: 1 } },
        });
        if (deduction.count === 0) {
          throw new ConflictException('Membership has no credits left or has expired');
        }

        const consumed = await tx.redemptionToken.updateMany({
          where: { id: record.id, status: 'PENDING' },
          data: { status: 'CONFIRMED', consumedAt: now },
        });
        if (consumed.count === 0) throw new ConflictException('This code was just used');

        const updatedSub = await tx.subscription.findUniqueOrThrow({ where: { id: record.subscriptionId } });
        const publicId = `SC-${randomBytes(4).toString('hex').toUpperCase()}`;
        const reimbursementPaise = item.reimbursementPaise ?? cafe.defaultReimbursementPaise;

        const redemption = await tx.redemption.create({
          data: {
            publicId,
            tokenId: record.id,
            subscriptionId: record.subscriptionId,
            userId: record.userId,
            cafeId,
            menuItemId: item.id,
            staffId: staff.id,
            status: 'CONFIRMED',
            creditsUsed: 1,
            retailValuePaise: item.pricePaise,
            reimbursementPaise,
            upgradePaise: item.upgradePaise,
            redeemedAt: now,
          },
          include: {
            cafe: { select: { id: true, name: true, locality: true } },
            menuItem: { select: { id: true, name: true, category: true, pricePaise: true } },
            user: { select: { id: true, name: true, phone: true } },
            staff: { select: { id: true, name: true } },
          },
        });

        await tx.creditTransaction.create({
          data: {
            subscriptionId: record.subscriptionId,
            userId: record.userId,
            type: 'REDEEM',
            credits: -1,
            balanceAfter: updatedSub.creditsRemaining,
            referenceType: 'REDEMPTION',
            referenceId: redemption.id,
            note: `${item.name} at ${cafe.name}`,
          },
        });

        await tx.notification.create({
          data: {
            userId: record.userId,
            audience: 'CUSTOMER',
            title: 'Coffee redeemed ☕',
            body: `${item.name} at ${cafe.name}. ${updatedSub.creditsRemaining} credits left this month.`,
            data: { screen: 'wallet', redemptionId: redemption.id },
          },
        });

        if (updatedSub.creditsRemaining <= 2 && updatedSub.creditsRemaining > 0) {
          await tx.notification.create({
            data: {
              userId: record.userId,
              audience: 'CUSTOMER',
              title: 'Running low on credits',
              body: `Only ${updatedSub.creditsRemaining} credits left. Top up before the month ends.`,
              data: { screen: 'memberships' },
            },
          });
        }

        await audit(tx as unknown as PrismaService, {
          actorId: staff.id,
          actorRole: staff.roles.join(','),
          action: 'REDEMPTION_CONFIRMED',
          entity: 'Redemption',
          entityId: redemption.id,
          metadata: {
            cafeId,
            userId: record.userId,
            itemId: item.id,
            reimbursementPaise,
            creditsRemaining: updatedSub.creditsRemaining,
          },
        });

        return {
          duplicate: false,
          redemption,
          creditsRemaining: updatedSub.creditsRemaining,
          reimbursementPaise,
          message: 'Coffee redeemed successfully',
        };
      },
      { isolationLevel: 'Serializable', timeout: 10_000 },
    );
  }

  async listMine(userId: string) {
    return this.prisma.redemption.findMany({
      where: { userId },
      orderBy: { redeemedAt: 'desc' },
      take: 100,
      include: {
        cafe: { select: { name: true, slug: true, locality: true, coverUrl: true } },
        menuItem: { select: { name: true, category: true, imageUrl: true } },
      },
    });
  }

  async getByPublicId(userId: string, publicId: string) {
    const redemption = await this.prisma.redemption.findFirst({
      where: { publicId, userId },
      include: {
        cafe: { select: { name: true, locality: true, address: true } },
        menuItem: { select: { name: true, category: true } },
      },
    });
    if (!redemption) throw new NotFoundException('Redemption not found');
    return redemption;
  }

  private async resolveCafe(staff: AuthUser, requestedCafeId?: string): Promise<string> {
    if (staff.roles.includes('ADMIN') || staff.roles.includes('SUPER_ADMIN')) {
      if (!requestedCafeId) throw new ForbiddenException('Select a café to confirm this redemption');
      const cafe = await this.prisma.cafe.findUnique({ where: { id: requestedCafeId } });
      if (!cafe) throw new NotFoundException('Café not found');
      return cafe.id;
    }

    const owned = await this.prisma.cafe.findMany({
      where: { ownerId: staff.id },
      select: { id: true },
    });
    const staffLinks = await this.prisma.cafeStaff.findMany({
      where: { userId: staff.id, isActive: true },
      select: { cafeId: true },
    });
    const allowed = new Set([...owned.map((c) => c.id), ...staffLinks.map((s) => s.cafeId)]);

    if (requestedCafeId) {
      if (!allowed.has(requestedCafeId)) throw new ForbiddenException('You do not work at this café');
      return requestedCafeId;
    }
    if (allowed.size === 1) return [...allowed][0];
    if (allowed.size === 0) throw new ForbiddenException('Your account is not linked to a café');
    throw new ForbiddenException('Select which café you are redeeming at');
  }
}
