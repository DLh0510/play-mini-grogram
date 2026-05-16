import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderGameStats } from '../order/order-game-stats.entity';
import { Order, OrderStatus } from '../order/order.entity';

@Injectable()
export class StatsService {
  constructor(
    @InjectRepository(OrderGameStats)
    private statsRepository: Repository<OrderGameStats>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  /**
   * 上传战绩
   */
  async upload(orderId: number, playerId: number, data: Partial<OrderGameStats>) {
    const order = await this.orderRepository.findOne({ where: { id: orderId } });
    if (!order) throw new NotFoundException('订单不存在');
    if (order.playerId !== playerId) throw new BadRequestException('无权操作');
    if (order.status !== OrderStatus.IN_PROGRESS && order.status !== OrderStatus.STATS_SUBMITTED) {
      throw new BadRequestException('订单状态不允许上传战绩');
    }

    // 计算 KD
    if (data.kills && data.deaths) {
      data.kdRatio = data.deaths > 0 ? Number((data.kills / data.deaths).toFixed(2)) : data.kills;
    }

    // 确定结果
    if (data.placement !== undefined) {
      if (data.placement === 1) data.result = 1;
      else if (data.placement <= 5) data.result = 2;
      else if (data.placement <= 10) data.result = 3;
      else data.result = 4;
    }

    const stats = this.statsRepository.create({
      ...data,
      orderId,
      playerId,
      gameId: order.gameId,
      dataSource: 'manual',
    });

    const saved = await this.statsRepository.save(stats);

    // 更新订单状态
    order.status = OrderStatus.STATS_SUBMITTED;
    await this.orderRepository.save(order);

    return saved;
  }

  /**
   * 确认战绩
   */
  async confirm(statsId: number, userId: number) {
    const stats = await this.statsRepository.findOne({ where: { id: statsId } });
    if (!stats) throw new NotFoundException('战绩不存在');

    const order = await this.orderRepository.findOne({ where: { id: stats.orderId } });
    if (!order || order.bossId !== userId) throw new BadRequestException('无权操作');

    stats.bossConfirmed = 1;
    stats.confirmedAt = new Date();
    await this.statsRepository.save(stats);

    return stats;
  }

  /**
   * 提出异议
   */
  async dispute(statsId: number, userId: number) {
    const stats = await this.statsRepository.findOne({ where: { id: statsId } });
    if (!stats) throw new NotFoundException('战绩不存在');

    const order = await this.orderRepository.findOne({ where: { id: stats.orderId } });
    if (!order || order.bossId !== userId) throw new BadRequestException('无权操作');

    stats.bossConfirmed = 2;
    await this.statsRepository.save(stats);

    // 更新订单状态为纠纷
    order!.status = OrderStatus.DISPUTE;
    await this.orderRepository.save(order!);

    return stats;
  }

  /**
   * 获取打手战绩列表
   */
  async getPlayerStats(playerId: number, page = 1, size = 20) {
    const [items, total] = await this.statsRepository.findAndCount({
      where: { playerId, bossConfirmed: 1 },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 获取订单战绩
   */
  async getOrderStats(orderId: number) {
    return this.statsRepository.find({
      where: { orderId },
      order: { roundNo: 'ASC' },
    });
  }
}
