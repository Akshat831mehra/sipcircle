import { Body, Controller, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { Throttle } from '@nestjs/throttler';
import { SupportService } from './support.service';
import { Public } from '../common/decorators';

class ContactDto {
  @IsString() @MinLength(2) @MaxLength(80) name!: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() phone?: string;
  @IsString() @MinLength(3) @MaxLength(120) subject!: string;
  @IsString() @MinLength(10) @MaxLength(2000) message!: string;
}

@ApiTags('support')
@Controller()
export class SupportController {
  constructor(private readonly support: SupportService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('contact')
  contact(@Body() dto: ContactDto) {
    return this.support.createTicket(dto);
  }
}
