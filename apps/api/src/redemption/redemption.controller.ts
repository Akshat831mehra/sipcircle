import { Body, Controller, Get, Headers, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsString } from 'class-validator';
import { RedemptionService } from './redemption.service';
import { CurrentUser } from '../common/decorators';
import type { AuthUser } from '../common/jwt-auth.guard';

class CreateIntentDto {
  @IsString()
  cafeId!: string;

  @IsString()
  menuItemId!: string;
}

@ApiTags('redemptions')
@ApiBearerAuth()
@Controller('redemptions')
export class RedemptionController {
  constructor(private readonly redemptions: RedemptionService) {}

  @Post('intent')
  intent(@CurrentUser() user: AuthUser, @Body() dto: CreateIntentDto) {
    return this.redemptions.createIntent(user.id, dto.cafeId, dto.menuItemId);
  }

  @Get('mine')
  mine(@CurrentUser() user: AuthUser) {
    return this.redemptions.listMine(user.id);
  }

  @Get(':publicId')
  byId(@CurrentUser() user: AuthUser, @Param('publicId') publicId: string) {
    return this.redemptions.getByPublicId(user.id, publicId);
  }
}
