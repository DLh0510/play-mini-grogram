import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('withdraw_record')
export class WithdrawRecord {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '用户' })
  userId: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '提现金额' })
  amount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, comment: '手续费/税费' })
  fee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, comment: '实际到账' })
  actualAmount: number;

  @Column({ length: 20, default: 'wechat_transfer', comment: '渠道' })
  channel: string;

  @Column({ length: 64, nullable: true, comment: '微信交易单号' })
  transactionId: string;

  @Column({ type: 'tinyint', default: 0, comment: '0-待审核 1-审核通过 2-打款中 3-已到账 4-拒绝' })
  status: number;

  @Column({ length: 200, nullable: true, comment: '拒绝原因' })
  rejectReason: string;

  @Column({ type: 'bigint', nullable: true, comment: '审核管理员' })
  reviewedBy: number;

  @Column({ type: 'datetime', nullable: true, comment: '审核时间' })
  reviewedAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '到账时间' })
  arrivedAt: Date;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
