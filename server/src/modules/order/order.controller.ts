import { Controller, Get, Post, Param, Body, Query } from '@nestjs/common';
import { OrderService } from './order.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('orders')
export class OrderController {
  constructor(private orderService: OrderService) {}

  /**
   * 创建订单
   */
  @Post()
  async create(
    @CurrentUser('id') userId: number,
    @Body() data: {
      gameId: number;
      playerId: number;
      pricingMode: number;
      unitPrice: number;
      quantity: number;
      orderType: number;
      scheduledAt?: Date;
      remark?: string;
    },
  ) {
    return this.orderService.create(userId, data);
  }

  /**
   * 我的订单列表
   */
  @Get()
  async findAll(
    @CurrentUser('id') userId: number,
    @Query('status') status?: number,
    @Query('role') role?: string,
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.orderService.findAll(userId, { status, role, page, size });
  }

  /**
   * 订单详情
   */
  @Get(':id')
  async findById(@Param('id') id: number) {
    return this.orderService.findById(id);
  }

  /**
   * 接单
   */
  @Post(':id/accept')
  async accept(
    @Param('id') orderId: number,
    @CurrentUser('id') playerId: number,
  ) {
    return this.orderService.accept(orderId, playerId);
  }

  /**
   * 开始游戏
   */
  @Post(':id/start')
  async start(
    @Param('id') orderId: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.orderService.start(orderId, userId);
  }

  /**
   * 标记完成
   */
  @Post(':id/complete')
  async complete(
    @Param('id') orderId: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.orderService.complete(orderId, userId);
  }

  /**
   * 取消订单
   */
  @Post(':id/cancel')
  async cancel(
    @Param('id') orderId: number,
    @CurrentUser('id') userId: number,
    @Body('reason') reason?: string,
  ) {
    return this.orderService.cancel(orderId, userId, reason);
  }
}
