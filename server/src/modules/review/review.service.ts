import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderReview } from './order-review.entity';
import { Order, OrderStatus } from '../order/order.entity';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(OrderReview)
    private reviewRepository: Repository<OrderReview>,
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
  ) {}

  /**
   * 提交评价
   */
  async create(reviewerId: number, data: {
    orderId: number;
    targetId: number;
    rating: number;
    tags?: string[];
    content?: string;
    isAnonymous?: number;
  }) {
    const order = await this.orderRepository.findOne({ where: { id: data.orderId } });
    if (!order) throw new BadRequestException('订单不存在');

    // 验证评价人是订单参与者
    if (order.bossId !== reviewerId && order.playerId !== reviewerId) {
      throw new BadRequestException('无权评价此订单');
    }

    // 验证订单已完成
    if (order.status !== OrderStatus.COMPLETED && order.status !== OrderStatus.AUTO_CONFIRMED) {
      throw new BadRequestException('订单未完成，无法评价');
    }

    // 检查是否已评价
    const existing = await this.reviewRepository.findOne({
      where: { orderId: data.orderId, reviewerId },
    });
    if (existing) throw new BadRequestException('已评价过此订单');

    const review = this.reviewRepository.create({
      ...data,
      reviewerId,
    });
    return this.reviewRepository.save(review);
  }

  /**
   * 获取所有评价（管理员）
   */
  async findAll(page = 1, size = 20) {
    const [items, total] = await this.reviewRepository.findAndCount({
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 删除评价（管理员）
   */
  async delete(id: number) {
    const review = await this.reviewRepository.findOne({ where: { id } });
    if (!review) throw new NotFoundException('评价不存在');
    await this.reviewRepository.remove(review);
    return { message: '已删除' };
  }

  /**
   * 获取打手评价列表
   */
  async getPlayerReviews(playerId: number, page = 1, size = 20) {
    const [items, total] = await this.reviewRepository.findAndCount({
      where: { targetId: playerId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }
}
