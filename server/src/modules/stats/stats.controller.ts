import { Controller, Get, Post, Put, Param, Body, Query } from '@nestjs/common';
import { StatsService } from './stats.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { OrderGameStats } from '../order/order-game-stats.entity';

@Controller('stats')
export class StatsController {
  constructor(private statsService: StatsService) {}

  /**
   * 上传战绩
   */
  @Post('upload')
  async upload(
    @CurrentUser('id') playerId: number,
    @Body() data: { orderId: number } & Partial<OrderGameStats>,
  ) {
    return this.statsService.upload(data.orderId, playerId, data);
  }

  /**
   * 确认战绩
   */
  @Post(':id/confirm')
  async confirm(
    @Param('id') statsId: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.statsService.confirm(statsId, userId);
  }

  /**
   * 提出异议
   */
  @Post(':id/dispute')
  async dispute(
    @Param('id') statsId: number,
    @CurrentUser('id') userId: number,
  ) {
    return this.statsService.dispute(statsId, userId);
  }

  /**
   * 获取订单战绩
   */
  @Public()
  @Get('order/:orderId')
  async getOrderStats(@Param('orderId') orderId: number) {
    return this.statsService.getOrderStats(orderId);
  }

  /**
   * 获取打手战绩列表
   */
  @Public()
  @Get('player/:playerId')
  async getPlayerStats(
    @Param('playerId') playerId: number,
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.statsService.getPlayerStats(playerId, page, size);
  }
}
