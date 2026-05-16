import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('payment')
export class PaymentController {
  constructor(private paymentService: PaymentService) {}

  /**
   * 获取订单支付信息
   */
  @Get('order/:orderId')
  async getByOrderId(@Param('orderId') orderId: number) {
    return this.paymentService.getByOrderId(orderId);
  }

  /**
   * Mock 支付
   */
  @Post('mock-pay')
  async mockPay(
    @CurrentUser('id') userId: number,
    @Body() data: { orderId: number; amount: number },
  ) {
    return this.paymentService.mockPay(data.orderId, userId, data.amount);
  }
}
