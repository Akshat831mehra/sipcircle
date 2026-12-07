import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { NotificationsModule } from '../notifications/notifications.module';
import { PaymentsModule } from '../payments/payments.module';
import { RedemptionModule } from '../redemption/redemption.module';

@Module({
  imports: [NotificationsModule, PaymentsModule, RedemptionModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
