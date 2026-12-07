import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CafeStatus, Role, SettlementStatus } from '@prisma/client';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { AdminService } from './admin.service';
import { PaymentsService } from '../payments/payments.service';
import { RedemptionService } from '../redemption/redemption.service';
import { CurrentUser, Roles } from '../common/decorators';
import type { AuthUser } from '../common/jwt-auth.guard';

class UpdateCafeDto {
  @IsOptional() @IsEnum(CafeStatus) status?: CafeStatus;
  @IsOptional() @IsInt() @Min(0) @Max(3000) commissionBps?: number;
  @IsOptional() @IsInt() @Min(2000) @Max(50000) defaultReimbursementPaise?: number;
  @IsOptional() @IsBoolean() isFeatured?: boolean;
  @IsOptional() @IsString() notes?: string;
}

class CreatePlanDto {
  @IsString() @MinLength(2) name!: string;
  @IsString() @MinLength(2) slug!: string;
  @IsOptional() @IsString() tagline?: string;
  @IsInt() @Min(10000) @Max(1000000) pricePaise!: number;
  @IsInt() @Min(1) @Max(60) credits!: number;
  @IsInt() @Min(7) @Max(90) validityDays!: number;
  @IsOptional() @IsArray() @IsString({ each: true }) features?: string[];
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsBoolean() autoRenewAllowed?: boolean;
  @IsOptional() @IsInt() sortOrder?: number;
}

class UpdatePlanDto {
  @IsOptional() @IsString() @MinLength(2) name?: string;
  @IsOptional() @IsString() tagline?: string;
  @IsOptional() @IsInt() @Min(10000) @Max(1000000) pricePaise?: number;
  @IsOptional() @IsInt() @Min(1) @Max(60) credits?: number;
  @IsOptional() @IsInt() @Min(7) @Max(90) validityDays?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) features?: string[];
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsBoolean() autoRenewAllowed?: boolean;
  @IsOptional() @IsInt() sortOrder?: number;
}

class RunSettlementDto {
  @IsDateString() periodStart!: string;
  @IsDateString() periodEnd!: string;
}

class UpdateSettlementDto {
  @IsOptional() @IsInt() @Min(-1000000) @Max(1000000) adjustmentsPaise?: number;
  @IsOptional() @IsEnum(SettlementStatus) status?: SettlementStatus;
  @IsOptional() @IsString() @MaxLength(500) notes?: string;
}

class PaySettlementDto {
  @IsString() @MinLength(4) utr!: string;
}

class RefundDto {
  @IsInt() @Min(100) amountPaise!: number;
  @IsString() @MinLength(3) reason!: string;
}

class CreateOfferDto {
  @IsString() @MinLength(3) title!: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsString() code?: string;
  @IsOptional() @IsEnum(['PERCENT', 'FIXED']) type?: 'PERCENT' | 'FIXED';
  @IsInt() @Min(1) value!: number;
  @IsOptional() @IsString() locality?: string;
  @IsOptional() @IsString() cafeId?: string;
  @IsOptional() @IsDateString() startsAt?: string;
  @IsOptional() @IsDateString() endsAt?: string;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

class ToggleOfferDto {
  @IsBoolean() isActive!: boolean;
}

class AdminConfirmDto {
  @IsString() @MinLength(20) token!: string;
  @IsString() cafeId!: string;
}

@ApiTags('admin')
@ApiBearerAuth()
@Roles(Role.ADMIN, Role.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    private readonly admin: AdminService,
    private readonly payments: PaymentsService,
    private readonly redemptions: RedemptionService,
  ) {}

  @Get('overview')
  overview() {
    return this.admin.overview();
  }

  @Get('analytics')
  analytics(@Query('days') days?: string) {
    return this.admin.analytics(Math.min(90, Math.max(7, Number(days) || 30)));
  }

  @Get('cafes')
  cafes(@Query('status') status?: string, @Query('q') q?: string) {
    return this.admin.cafes(status, q);
  }

  @Patch('cafes/:cafeId')
  updateCafe(@CurrentUser() user: AuthUser, @Param('cafeId') cafeId: string, @Body() dto: UpdateCafeDto) {
    return this.admin.updateCafe(user.id, cafeId, dto);
  }

  @Get('plans')
  plans() {
    return this.admin.plans();
  }

  @Post('plans')
  createPlan(@Body() dto: CreatePlanDto) {
    return this.admin.createPlan(dto);
  }

  @Patch('plans/:id')
  updatePlan(@Param('id') id: string, @Body() dto: UpdatePlanDto) {
    return this.admin.updatePlan(id, dto);
  }

  @Get('customers')
  customers(@Query('q') q?: string, @Query('page') page?: string) {
    return this.admin.customers(q, Math.max(1, Number(page) || 1));
  }

  @Get('payments')
  paymentsList(@Query('page') page?: string) {
    return this.admin.payments(Math.max(1, Number(page) || 1));
  }

  @Post('payments/:id/refund')
  refund(@Param('id') id: string, @Body() dto: RefundDto) {
    return this.payments.refund(id, dto.amountPaise, dto.reason);
  }

  @Get('settlements')
  settlements() {
    return this.admin.settlements();
  }

  @Post('settlements/run')
  runSettlements(@CurrentUser() user: AuthUser, @Body() dto: RunSettlementDto) {
    return this.admin.runSettlements(user.id, dto.periodStart, dto.periodEnd);
  }

  @Patch('settlements/:id')
  updateSettlement(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: UpdateSettlementDto) {
    return this.admin.updateSettlement(user.id, id, dto);
  }

  @Post('settlements/:id/pay')
  paySettlement(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: PaySettlementDto) {
    return this.admin.paySettlement(user.id, id, dto.utr);
  }

  @Get('tickets')
  tickets() {
    return this.admin.tickets();
  }

  @Get('offers')
  offers() {
    return this.admin.offers();
  }

  @Post('offers')
  createOffer(@Body() dto: CreateOfferDto) {
    return this.admin.createOffer(dto);
  }

  @Patch('offers/:id')
  toggleOffer(@Param('id') id: string, @Body() dto: ToggleOfferDto) {
    return this.admin.toggleOffer(id, dto.isActive);
  }

  @Get('audit-logs')
  auditLogs() {
    return this.admin.auditLogs();
  }

  @Post('redemptions/confirm')
  confirmRedemption(@CurrentUser() user: AuthUser, @Body() dto: AdminConfirmDto) {
    return this.redemptions.confirm(user, dto.token, dto.cafeId);
  }
}
