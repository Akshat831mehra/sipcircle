import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { MenuCategory, Role, StaffRole } from '@prisma/client';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PartnerService } from './partner.service';
import { CurrentUser, Roles } from '../common/decorators';
import type { AuthUser } from '../common/jwt-auth.guard';

class CafeParamDto {
  @IsString() cafeId!: string;
}

class UpdateCafeDto {
  @IsOptional() @IsString() @MinLength(2) name?: string;
  @IsOptional() @IsString() @MaxLength(120) tagline?: string;
  @IsOptional() @IsString() @MaxLength(2000) description?: string;
  @IsOptional() @IsString() address?: string;
  @IsOptional() @IsString() landmark?: string;
  @IsOptional() @IsString() phone?: string;
  @IsOptional() @IsString() instagram?: string;
  @IsOptional() @IsNumber() latitude?: number;
  @IsOptional() @IsNumber() longitude?: number;
  @IsOptional() @IsObject() openingHours?: Record<string, { open: string; close: string; closed?: boolean }>;
  @IsOptional() @IsArray() @ArrayMaxSize(12) @IsString({ each: true }) images?: string[];
  @IsOptional() @IsArray() @IsString({ each: true }) amenities?: string[];
  @IsOptional() @IsString() coverUrl?: string;
}

class CreateMenuItemDto {
  @IsString() @MinLength(2) name!: string;
  @IsOptional() @IsString() description?: string;
  @IsEnum(MenuCategory) category!: MenuCategory;
  @IsInt() @Min(1000) @Max(200000) pricePaise!: number;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsBoolean() isAvailable?: boolean;
  @IsOptional() @IsBoolean() isMembershipEligible?: boolean;
  @IsOptional() @IsInt() @Min(0) @Max(100000) upgradePaise?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsInt() sortOrder?: number;
}

class UpdateMenuItemDto {
  @IsOptional() @IsString() @MinLength(2) name?: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsEnum(MenuCategory) category?: MenuCategory;
  @IsOptional() @IsInt() @Min(1000) @Max(200000) pricePaise?: number;
  @IsOptional() @IsString() imageUrl?: string;
  @IsOptional() @IsBoolean() isAvailable?: boolean;
  @IsOptional() @IsBoolean() isMembershipEligible?: boolean;
  @IsOptional() @IsInt() @Min(0) @Max(100000) upgradePaise?: number;
  @IsOptional() @IsArray() @IsString({ each: true }) tags?: string[];
  @IsOptional() @IsInt() sortOrder?: number;
}

class CreateStaffDto {
  @IsString() @MinLength(2) name!: string;
  @IsEmail() email!: string;
  @IsString() @MinLength(8) password!: string;
  @IsEnum(StaffRole) role!: StaffRole;
}

class UpdateStaffDto {
  @IsOptional() @IsEnum(StaffRole) role?: StaffRole;
  @IsOptional() @IsBoolean() isActive?: boolean;
}

class RecordSaleDto {
  @IsString() cafeId!: string;
  @IsInt() @Min(100) @Max(500000) amountPaise!: number;
  @IsOptional() @IsString() note?: string;
  @IsOptional() @IsString() menuItemId?: string;
  @IsOptional() @IsString() redemptionId?: string;
}

@ApiTags('partner')
@ApiBearerAuth()
@Roles(Role.CAFE_OWNER)
@Controller('partner')
export class PartnerController {
  constructor(private readonly partner: PartnerService) {}

  @Get('cafes')
  cafes(@CurrentUser() user: AuthUser) {
    return this.partner.ownedCafes(user.id);
  }

  @Get('context')
  context(@CurrentUser() user: AuthUser) {
    return this.partner.dashboardContext(user);
  }

  @Get('overview')
  overview(@CurrentUser() user: AuthUser, @Query('cafeId') cafeId?: string) {
    return this.partner.overview(user.id, cafeId);
  }

  @Get('analytics')
  analytics(
    @CurrentUser() user: AuthUser,
    @Query('cafeId') cafeId?: string,
    @Query('days') days?: string,
  ) {
    const parsed = Math.min(90, Math.max(7, Number(days) || 30));
    return this.partner.analytics(user.id, cafeId, parsed);
  }

  @Patch('cafes/:cafeId')
  updateCafe(@CurrentUser() user: AuthUser, @Param() params: CafeParamDto, @Body() dto: UpdateCafeDto) {
    return this.partner.updateCafe(user.id, params.cafeId, { ...dto } as Record<string, unknown>);
  }

  @Get('cafes/:cafeId/menu')
  menu(@CurrentUser() user: AuthUser, @Param() params: CafeParamDto) {
    return this.partner.menuItems(user.id, params.cafeId);
  }

  @Post('cafes/:cafeId/menu')
  createMenuItem(
    @CurrentUser() user: AuthUser,
    @Param() params: CafeParamDto,
    @Body() dto: CreateMenuItemDto,
  ) {
    return this.partner.createMenuItem(user.id, params.cafeId, dto);
  }

  @Patch('menu/:itemId')
  updateMenuItem(
    @CurrentUser() user: AuthUser,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateMenuItemDto,
  ) {
    return this.partner.updateMenuItem(user.id, itemId, dto);
  }

  @Delete('menu/:itemId')
  deleteMenuItem(@CurrentUser() user: AuthUser, @Param('itemId') itemId: string) {
    return this.partner.deleteMenuItem(user.id, itemId);
  }

  @Get('cafes/:cafeId/staff')
  staff(@CurrentUser() user: AuthUser, @Param() params: CafeParamDto) {
    return this.partner.staff(user.id, params.cafeId);
  }

  @Post('cafes/:cafeId/staff')
  addStaff(@CurrentUser() user: AuthUser, @Param() params: CafeParamDto, @Body() dto: CreateStaffDto) {
    return this.partner.addStaff(user.id, params.cafeId, dto);
  }

  @Patch('staff/:staffId')
  updateStaff(
    @CurrentUser() user: AuthUser,
    @Param('staffId') staffId: string,
    @Body() dto: UpdateStaffDto,
  ) {
    return this.partner.updateStaff(user.id, staffId, dto);
  }

  @Get('settlements')
  settlements(@CurrentUser() user: AuthUser, @Query('cafeId') cafeId?: string) {
    return this.partner.settlements(user.id, cafeId);
  }

  @Get('sales')
  sales(@CurrentUser() user: AuthUser, @Query('cafeId') cafeId?: string) {
    return this.partner.recentSales(user.id, cafeId);
  }

  @Post('sales')
  recordSale(@CurrentUser() user: AuthUser, @Body() dto: RecordSaleDto) {
    return this.partner.recordSale(user.id, dto.cafeId, dto);
  }
}
