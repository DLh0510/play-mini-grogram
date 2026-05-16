import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { OrderPayment } from '../order/order-payment.entity';

@Injectable()
export class PaymentService {
  constructor(
    @InjectRepository(OrderPayment)
    private paymentRepository: Repository<OrderPayment>,
  ) {}

  /**
   * 获取支付记录
   */
  async getByOrderId(orderId: number) {
    return this.paymentRepository.findOne({ where: { orderId } });
  }

  /**
   * Mock 支付（MVP 阶段）
   */
  async mockPay(orderId: number, userId: number, amount: number) {
    const payment = this.paymentRepository.create({
      orderId,
      userId,
      amount,
      paymentMethod: 'mock',
      status: 1,
      paidAt: new Date(),
    });
    return this.paymentRepository.save(payment);
  }

  /**
   * 退款
   */
  async refund(orderId: number) {
    const payment = await this.paymentRepository.findOne({ where: { orderId } });
    if (payment) {
      payment.status = 2;
      payment.refundedAt = new Date();
      return this.paymentRepository.save(payment);
    }
    return null;
  }
}
