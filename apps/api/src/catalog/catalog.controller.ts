import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { MenuCategory } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBooleanString, IsEnum, IsInt, IsNumberString, IsOptional, IsString } from 'class-validator';
import { CatalogService } from './catalog.service';
import { Public } from '../common/decorators';

class CafeQueryDto {
  @IsOptional() @IsString() q?: string;
  @IsOptional() @IsString() locality?: string;
  @IsOptional() @IsEnum(MenuCategory) category?: MenuCategory;
  @IsOptional() @IsNumberString() minRating?: string;
  @IsOptional() @IsBooleanString() eligibleOnly?: string;
  @IsOptional() @IsBooleanString() featured?: string;
  @IsOptional() @IsEnum(['popular', 'newest', 'rating', 'nearest']) sort?: 'popular' | 'newest' | 'rating' | 'nearest';
  @IsOptional() @IsNumberString() lat?: string;
  @IsOptional() @IsNumberString() lng?: string;
  @IsOptional() @Transform(({ value }) => Number(value)) @IsInt() page?: number;
  @IsOptional() @Transform(({ value }) => Number(value)) @IsInt() limit?: number;
}

@ApiTags('catalog')
@Public()
@Controller()
export class CatalogController {
  constructor(private readonly catalog: CatalogService) {}

  @Get('cafes')
  cafes(@Query() query: CafeQueryDto) {
    return this.catalog.listCafes({
      q: query.q,
      locality: query.locality,
      category: query.category,
      minRating: query.minRating ? Number(query.minRating) : undefined,
      eligibleOnly: query.eligibleOnly !== 'false',
      featured: query.featured === 'true',
      sort: query.sort,
      lat: query.lat ? Number(query.lat) : undefined,
      lng: query.lng ? Number(query.lng) : undefined,
      page: query.page,
      limit: query.limit,
    });
  }

  @Get('cafes/meta/localities')
  localities() {
    return this.catalog.localities();
  }

  @Get('cafes/:slug')
  cafe(@Param('slug') slug: string) {
    return this.catalog.getCafe(slug);
  }

  @Get('home')
  home() {
    return this.catalog.home();
  }

  @Get('cities/jaipur/localities')
  jaipurLocalities() {
    return this.catalog.localities();
  }
}
