import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { ReviewsService } from './reviews.service';
import { CurrentUser, Public } from '../common/decorators';
import type { AuthUser } from '../common/jwt-auth.guard';

class CreateReviewDto {
  @IsString() cafeId!: string;
  @IsInt() @Min(1) @Max(5) rating!: number;
  @IsOptional() @IsString() @MaxLength(600) comment?: string;
}

@ApiTags('reviews')
@Controller()
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get('cafes/:cafeId/reviews')
  list(@Param('cafeId') cafeId: string) {
    return this.reviews.list(cafeId);
  }

  @ApiBearerAuth()
  @Post('reviews')
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateReviewDto) {
    return this.reviews.create(user.id, dto.cafeId, dto.rating, dto.comment);
  }
}
