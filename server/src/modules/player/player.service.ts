import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlayerProfile } from './player-profile.entity';
import { PlayerLevel } from './player-level.entity';

@Injectable()
export class PlayerService {
  constructor(
    @InjectRepository(PlayerProfile)
    private playerRepository: Repository<PlayerProfile>,
    @InjectRepository(PlayerLevel)
    private levelRepository: Repository<PlayerLevel>,
  ) {}

  /**
   * 获取打手列表（老板视角）
   */
  async findAll(query: {
    gameId?: number;
    levelId?: number;
    gender?: number;
    minPrice?: number;
    maxPrice?: number;
    sortBy?: string;
    page?: number;
    size?: number;
  }) {
    const qb = this.playerRepository
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.user', 'u')
      .where('p.status = :status', { status: 1 })
      .andWhere('p.onlineStatus = :online', { online: 1 });

    if (query.gameId) {
      qb.andWhere('p.gameId = :gameId', { gameId: query.gameId });
    }
    if (query.levelId) {
      qb.andWhere('p.levelId = :levelId', { levelId: query.levelId });
    }
    if (query.gender) {
      qb.andWhere('u.gender = :gender', { gender: query.gender });
    }
    if (query.minPrice) {
      qb.andWhere('p.priceHourly >= :minPrice', { minPrice: query.minPrice });
    }
    if (query.maxPrice) {
      qb.andWhere('p.priceHourly <= :maxPrice', { maxPrice: query.maxPrice });
    }

    // 排序
    switch (query.sortBy) {
      case 'price_asc':
        qb.orderBy('p.priceHourly', 'ASC');
        break;
      case 'price_desc':
        qb.orderBy('p.priceHourly', 'DESC');
        break;
      case 'orders':
        qb.orderBy('p.totalOrders', 'DESC');
        break;
      case 'rating':
        qb.orderBy('p.goodRate', 'DESC');
        break;
      default:
        qb.orderBy('p.totalOrders', 'DESC');
    }

    const page = query.page || 1;
    const size = query.size || 20;
    qb.skip((page - 1) * size).take(size);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, size };
  }

  /**
   * 获取打手详情
   */
  async findById(id: number) {
    const player = await this.playerRepository.findOne({
      where: { id, status: 1 },
    });
    if (!player) {
      throw new NotFoundException('打手不存在');
    }
    return player;
  }

  /**
   * 获取打手详情（带用户信息）
   */
  async findDetail(id: number) {
    const player = await this.playerRepository
      .createQueryBuilder('p')
      .leftJoinAndSelect('p.user', 'u')
      .where('p.id = :id', { id })
      .getOne();
    if (!player) {
      throw new NotFoundException('打手不存在');
    }
    return player;
  }

  /**
   * 申请成为打手
   */
  async apply(userId: number, data: Partial<PlayerProfile>) {
    const existing = await this.playerRepository.findOne({
      where: { userId, gameId: data.gameId },
    });
    if (existing) {
      throw new BadRequestException('已申请过该游戏');
    }

    const player = this.playerRepository.create({
      ...data,
      userId,
      status: 0, // 待审核
    });
    return this.playerRepository.save(player);
  }

  /**
   * 更新打手资料
   */
  async updateProfile(id: number, data: Partial<PlayerProfile>) {
    await this.playerRepository.update(id, data);
    return this.findById(id);
  }

  /**
   * 切换在线状态
   */
  async toggleOnline(id: number) {
    const player = await this.findById(id);
    player.onlineStatus = player.onlineStatus === 1 ? 0 : 1;
    return this.playerRepository.save(player);
  }

  /**
   * 审核打手（管理员）
   */
  async approve(id: number, approved: boolean) {
    const player = await this.findById(id);
    player.status = approved ? 1 : 2;
    if (approved) {
      player.verifiedAt = new Date();
    }
    return this.playerRepository.save(player);
  }
}
