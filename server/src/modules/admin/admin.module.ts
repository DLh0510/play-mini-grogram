import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminService } from './admin.service';
import { AdminController } from './admin.controller';
import { AdminLog } from './admin-log.entity';
import { Order } from '../order/order.entity';
import { User } from '../user/user.entity';
import { PlayerProfile } from '../player/player-profile.entity';
import { WithdrawRecord } from '../wallet/withdraw-record.entity';
import { PlayerLevel } from '../player/player-level.entity';

@Module({
  imports: [TypeOrmModule.forFeature([AdminLog, Order, User, PlayerProfile, WithdrawRecord, PlayerLevel])],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
