import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { Throttle } from '@nestjs/throttler';
import { PartnerService } from './partner.service';
import { RedemptionService } from '../redemption/redemption.service';
import { CurrentUser, Public, Roles } from '../common/decorators';
import type { AuthUser } from '../common/jwt-auth.guard';

class ConfirmDto {
  @IsString() @MinLength(20) token!: string;
  @IsOptional() @IsString() cafeId?: string;
}

class ApplicationDto {
  @IsString() @MinLength(2) ownerName!: string;
  @IsEmail() email!: string;
  @IsString() @MinLength(10) phone!: string;
  @IsString() @MinLength(8) password!: string;
  @IsString() @MinLength(2) businessName!: string;
  @IsString() locality!: string;
  @IsString() @MinLength(6) address!: string;
  @IsOptional() @IsString() gstNumber?: string;
  @IsOptional() @IsString() instagram?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() documentUrl?: string;
}

@ApiTags('café applications')
@Controller('partner')
export class PartnerApplicationController {
  constructor(private readonly partner: PartnerService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('applications')
  apply(@Body() dto: ApplicationDto) {
    return this.partner.apply(dto);
  }
}

@ApiTags('redemption scanner')
@ApiBearerAuth()
@Roles(Role.CAFE_OWNER, Role.CAFE_STAFF)
@Controller('scan')
export class ScanController {
  constructor(
    private readonly partner: PartnerService,
    private readonly redemptions: RedemptionService,
  ) {}

  @Get('context')
  context(@CurrentUser() user: AuthUser) {
    return this.partner.scanContext(user.id);
  }

  @Get('history')
  history(@CurrentUser() user: AuthUser, @Query('cafeId') cafeId: string) {
    return this.partner.scanHistory(user.id, cafeId);
  }

  @Throttle({ default: { limit: 20, ttl: 60_000 } })
  @Post('confirm')
  confirm(@CurrentUser() user: AuthUser, @Body() dto: ConfirmDto) {
    return this.redemptions.confirm(user, dto.token, dto.cafeId);
  }
}
