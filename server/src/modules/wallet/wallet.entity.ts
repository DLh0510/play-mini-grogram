import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  UpdateDateColumn,
} from 'typeorm';

@Entity('wallet')
export class Wallet {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', unique: true, comment: '用户' })
  userId: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, comment: '可用余额' })
  balance: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, comment: '冻结金额' })
  frozen: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, comment: '累计收入' })
  totalIncome: number;

  @Column({ type: 'decimal', precision: 12, scale: 2, default: 0, comment: '累计提现' })
  totalWithdraw: number;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
