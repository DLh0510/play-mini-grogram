import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { GameService } from './game.service';
import { GameController } from './game.controller';
import { Game } from './game.entity';
import { PlayerLevel } from '../player/player-level.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Game, PlayerLevel])],
  controllers: [GameController],
  providers: [GameService],
  exports: [GameService],
})
export class GameModule {}
