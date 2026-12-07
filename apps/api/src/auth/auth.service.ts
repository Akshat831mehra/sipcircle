import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createHash, randomBytes } from 'crypto';
import { PrismaService } from '../prisma/prisma.service';
import { normalizeIndianPhone } from '../common/phone';

const REFRESH_DAYS = Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? 30);

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async requestOtp(phoneInput: string, ip?: string) {
    const phone = normalizeIndianPhone(phoneInput);
    const devMode = process.env.NODE_ENV !== 'production';
    const code = devMode ? (process.env.DEV_OTP ?? '123456') : String(Math.floor(100000 + Math.random() * 900000));
    const codeHash = await bcrypt.hash(code, 10);

    await this.prisma.$transaction([
      this.prisma.otpChallenge.updateMany({
        where: { phone, consumedAt: null },
        data: { consumedAt: new Date() },
      }),
      this.prisma.otpChallenge.create({
        data: { phone, codeHash, expiresAt: new Date(Date.now() + 5 * 60_000), ip },
      }),
    ]);

    // Production: deliver via SMS provider (MSG91/Twilio) here. Never log OTPs in prod.
    return {
      message: 'OTP sent',
      phone,
      expiresInSeconds: 300,
      ...(devMode ? { devCode: code } : {}),
    };
  }

  async verifyOtp(phoneInput: string, code: string, name?: string) {
    const phone = normalizeIndianPhone(phoneInput);
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phone, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!challenge) throw new BadRequestException('OTP expired. Request a new one.');
    if (challenge.attempts >= 5) throw new BadRequestException('Too many attempts. Request a new OTP.');

    const ok = await bcrypt.compare(code, challenge.codeHash);
    if (!ok) {
      await this.prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      throw new BadRequestException('Incorrect OTP');
    }

    await this.prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { consumedAt: new Date() },
    });

    let user = await this.prisma.user.findUnique({ where: { phone } });
    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone,
          name: name?.trim() || 'Coffee Lover',
          roles: [Role.CUSTOMER],
          profile: {
            create: {
              city: 'Jaipur',
              referralCode: `SC${randomBytes(3).toString('hex').toUpperCase()}`,
            },
          },
        },
      });
    } else if (name?.trim() && user.name === 'Coffee Lover') {
      user = await this.prisma.user.update({ where: { id: user.id }, data: { name: name.trim() } });
    }

    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.issueSession(user);
  }

  async passwordLogin(email: string, password: string) {
    const user = await this.prisma.user.findUnique({ where: { email: email.toLowerCase().trim() } });
    if (!user?.passwordHash) throw new UnauthorizedException('Invalid email or password');
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid email or password');
    if (!user.isActive) throw new UnauthorizedException('This account is disabled');
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    return this.issueSession(user);
  }

  async refresh(refreshToken: string) {
    const tokenHash = sha256(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date() || !stored.user.isActive) {
      throw new UnauthorizedException('Session expired. Please sign in again.');
    }
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });
    return this.issueSession(stored.user);
  }

  async logout(refreshToken?: string) {
    if (!refreshToken) return { success: true };
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash: sha256(refreshToken), revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { success: true };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        phone: true,
        email: true,
        avatarUrl: true,
        roles: true,
        createdAt: true,
        profile: true,
        subscriptions: {
          where: { status: 'ACTIVE', endsAt: { gt: new Date() } },
          orderBy: { createdAt: 'desc' },
          take: 1,
          include: { plan: true },
        },
      },
    });
    if (!user) throw new UnauthorizedException();
    return { ...user, activeSubscription: user.subscriptions[0] ?? null };
  }

  private async issueSession(user: {
    id: string;
    name: string;
    phone: string | null;
    email: string | null;
    roles: Role[];
  }) {
    const payload = { sub: user.id, roles: user.roles, type: 'access' as const };
    const accessToken = await this.jwt.signAsync(payload, {
      secret: process.env.JWT_ACCESS_SECRET ?? 'dev-access-secret',
      expiresIn: (process.env.ACCESS_TOKEN_TTL ?? '15m') as never,
    });

    const refreshToken = randomBytes(48).toString('base64url');
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: sha256(refreshToken),
        expiresAt: new Date(Date.now() + REFRESH_DAYS * 86_400_000),
      },
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        email: user.email,
        roles: user.roles,
      },
    };
  }
}

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}
