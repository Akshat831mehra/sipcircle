import { Module } from '@nestjs/common';
import { PartnerController } from './partner.controller';
import { PartnerApplicationController, ScanController } from './scan.controller';
import { PartnerService } from './partner.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { RedemptionModule } from '../redemption/redemption.module';

@Module({
  imports: [NotificationsModule, RedemptionModule],
  controllers: [PartnerController, PartnerApplicationController, ScanController],
  providers: [PartnerService],
  exports: [PartnerService],
})
export class PartnerModule {}
