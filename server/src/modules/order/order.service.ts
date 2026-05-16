import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from './order.entity';
import { OrderPayment } from './order-payment.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderPayment)
    private paymentRepository: Repository<OrderPayment>,
  ) {}

  /**
   * 创建订单
   */
  async create(userId: number, data: {
    gameId: number;
    playerId: number;
    pricingMode: number;
    unitPrice: number;
    quantity: number;
    orderType: number;
    scheduledAt?: Date;
    remark?: string;
  }) {
    const totalAmount = data.unitPrice * data.quantity;
    const platformFee = totalAmount * 0.2; // 20% 平台抽成
    const playerIncome = totalAmount - platformFee;

    // 接单截止时间：立即单5分钟，预约单30分钟
    const expireAt = data.orderType === 1
      ? new Date(Date.now() + 5 * 60 * 1000)
      : new Date(new Date(data.scheduledAt!).getTime() - 30 * 60 * 1000);

    const order = this.orderRepository.create({
      orderNo: this.generateOrderNo(),
      gameId: data.gameId,
      bossId: userId,
      playerId: data.playerId,
      pricingMode: data.pricingMode,
      unitPrice: data.unitPrice,
      quantity: data.quantity,
      totalAmount,
      platformFee,
      playerIncome,
      orderType: data.orderType,
      scheduledAt: data.scheduledAt,
      expireAt,
      status: OrderStatus.PENDING_ACCEPT,
      remark: data.remark,
    });

    const savedOrder = await this.orderRepository.save(order);

    // 创建支付记录
    const payment = this.paymentRepository.create({
      orderId: savedOrder.id,
      userId,
      amount: totalAmount,
      paymentMethod: 'mock',
      status: 1, // MVP 阶段直接标记已支付
      paidAt: new Date(),
    });
    await this.paymentRepository.save(payment);

    return savedOrder;
  }

  /**
   * 获取订单列表
   */
  async findAll(userId: number, query: {
    status?: number;
    role?: string;
    page?: number;
    size?: number;
  }) {
    const qb = this.orderRepository.createQueryBuilder('o');

    if (query.role === 'player') {
      qb.where('o.playerId = :userId', { userId });
    } else {
      qb.where('o.bossId = :userId', { userId });
    }

    if (query.status !== undefined) {
      qb.andWhere('o.status = :status', { status: query.status });
    }

    qb.orderBy('o.createdAt', 'DESC');

    const page = query.page || 1;
    const size = query.size || 20;
    qb.skip((page - 1) * size).take(size);

    const [items, total] = await qb.getManyAndCount();
    return { items, total, page, size };
  }

  /**
   * 获取订单详情
   */
  async findById(id: number) {
    const order = await this.orderRepository.findOne({ where: { id } });
    if (!order) {
      throw new NotFoundException('订单不存在');
    }
    return order;
  }

  /**
   * 接单
   */
  async accept(orderId: number, playerId: number) {
    const order = await this.findById(orderId);

    if (order.playerId !== playerId) {
      throw new BadRequestException('无权操作此订单');
    }
    if (order.status !== OrderStatus.PENDING_ACCEPT) {
      throw new BadRequestException('订单状态不允许接单');
    }
    if (new Date() > order.expireAt) {
      throw new BadRequestException('订单已过期');
    }

    order.status = OrderStatus.ACCEPTED;
    order.acceptedAt = new Date();
    return this.orderRepository.save(order);
  }

  /**
   * 开始游戏
   */
  async start(orderId: number, userId: number) {
    const order = await this.findById(orderId);

    if (order.bossId !== userId && order.playerId !== userId) {
      throw new BadRequestException('无权操作此订单');
    }
    if (order.status !== OrderStatus.ACCEPTED) {
      throw new BadRequestException('订单状态不允许开始');
    }

    order.status = OrderStatus.IN_PROGRESS;
    order.startedAt = new Date();
    return this.orderRepository.save(order);
  }

  /**
   * 标记完成
   */
  async complete(orderId: number, userId: number) {
    const order = await this.findById(orderId);

    if (order.bossId !== userId && order.playerId !== userId) {
      throw new BadRequestException('无权操作此订单');
    }
    if (order.status !== OrderStatus.IN_PROGRESS && order.status !== OrderStatus.STATS_SUBMITTED) {
      throw new BadRequestException('订单状态不允许完成');
    }

    order.status = OrderStatus.COMPLETED;
    order.completedAt = new Date();
    return this.orderRepository.save(order);
  }

  /**
   * 取消订单
   */
  async cancel(orderId: number, userId: number, reason?: string) {
    const order = await this.findById(orderId);

    if (order.bossId !== userId && order.playerId !== userId) {
      throw new BadRequestException('无权操作此订单');
    }

    const cancelBy = order.bossId === userId ? 1 : 2;

    // 老板取消：接单前可直接取消，接单后需协商
    if (cancelBy === 1 && order.status > OrderStatus.PENDING_ACCEPT) {
      throw new BadRequestException('打手已接单，无法直接取消');
    }

    order.status = OrderStatus.BOSS_CANCELLED;
    order.cancelReason = reason || '';
    order.cancelBy = cancelBy;
    return this.orderRepository.save(order);
  }

  /**
   * 生成订单号
   */
  private generateOrderNo(): string {
    const now = new Date();
    const date = now.toISOString().slice(0, 10).replace(/-/g, '');
    const time = now.toTimeString().slice(0, 8).replace(/:/g, '');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `ORD${date}${time}${random}`;
  }
}
