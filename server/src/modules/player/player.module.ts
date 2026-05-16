import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlayerService } from './player.service';
import { PlayerController } from './player.controller';
import { PlayerProfile } from './player-profile.entity';
import { PlayerLevel } from './player-level.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PlayerProfile, PlayerLevel])],
  controllers: [PlayerController],
  providers: [PlayerService],
  exports: [PlayerService],
})
export class PlayerModule {}
