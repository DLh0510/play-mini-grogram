import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Game } from './game.entity';
import { PlayerLevel } from '../player/player-level.entity';

@Injectable()
export class GameService {
  constructor(
    @InjectRepository(Game)
    private gameRepository: Repository<Game>,
    @InjectRepository(PlayerLevel)
    private levelRepository: Repository<PlayerLevel>,
  ) {}

  async findAll() {
    return this.gameRepository.find({
      where: { status: 1 },
      order: { sortOrder: 'ASC' },
    });
  }

  async findById(id: number) {
    const game = await this.gameRepository.findOne({ where: { id } });
    if (!game) {
      throw new NotFoundException('游戏不存在');
    }
    return game;
  }

  async getAllLevels() {
    return this.levelRepository.find({
      where: { status: 1 },
      order: { gameId: 'ASC', sortOrder: 'ASC' },
    });
  }

  async getLevels(gameId: number) {
    return this.levelRepository.find({
      where: { gameId, status: 1 },
      order: { sortOrder: 'ASC' },
    });
  }

  async create(data: Partial<Game>) {
    const game = this.gameRepository.create(data);
    return this.gameRepository.save(game);
  }

  async update(id: number, data: Partial<Game>) {
    await this.gameRepository.update(id, data);
    return this.findById(id);
  }
}
