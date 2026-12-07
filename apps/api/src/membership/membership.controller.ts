import { Body, Controller, Get, Headers, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MinLength } from 'class-validator';
import { Throttle } from '@nestjs/throttler';
import { MembershipService } from './membership.service';
import { CurrentUser, Public } from '../common/decorators';
import type { AuthUser } from '../common/jwt-auth.guard';

class SubscribeDto {
  @IsString()
  @MinLength(1)
  planId!: string;

  @IsOptional()
  @IsBoolean()
  autoRenew?: boolean;
}

class CancelDto {
  @IsOptional()
  @IsString()
  reason?: string;
}

class AutoRenewDto {
  @IsBoolean()
  enabled!: boolean;
}

@ApiTags('memberships')
@Controller()
export class MembershipController {
  constructor(private readonly membership: MembershipService) {}

  @Public()
  @Get('plans')
  plans() {
    return this.membership.listPlans();
  }

  @ApiBearerAuth()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  @Post('memberships/subscribe')
  subscribe(
    @CurrentUser() user: AuthUser,
    @Body() dto: SubscribeDto,
    @Headers('idempotency-key') idempotencyKey?: string,
  ) {
    return this.membership.subscribe(user.id, dto.planId, dto.autoRenew ?? false, idempotencyKey);
  }

  @ApiBearerAuth()
  @Get('memberships/me')
  mine(@CurrentUser() user: AuthUser) {
    return this.membership.getMine(user.id);
  }

  @ApiBearerAuth()
  @Post('memberships/cancel')
  cancel(@CurrentUser() user: AuthUser, @Body() dto: CancelDto) {
    return this.membership.cancel(user.id, dto.reason);
  }

  @ApiBearerAuth()
  @Patch('memberships/auto-renew')
  autoRenew(@CurrentUser() user: AuthUser, @Body() dto: AutoRenewDto) {
    return this.membership.setAutoRenew(user.id, dto.enabled);
  }
}
