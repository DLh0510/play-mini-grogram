import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('order_payment')
export class OrderPayment {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '关联订单' })
  orderId: number;

  @Column({ type: 'bigint', comment: '支付用户' })
  userId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '金额' })
  amount: number;

  @Column({ length: 20, default: 'mock', comment: '支付方式: wechat/mock' })
  paymentMethod: string;

  @Column({ length: 64, nullable: true, comment: '微信支付单号' })
  transactionId: string;

  @Column({ type: 'tinyint', default: 0, comment: '0-待支付 1-已支付 2-已退款 3-部分退款' })
  status: number;

  @Column({ type: 'datetime', nullable: true, comment: '支付时间' })
  paidAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '退款时间' })
  refundedAt: Date;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
