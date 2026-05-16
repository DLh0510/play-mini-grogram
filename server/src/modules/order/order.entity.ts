import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum OrderStatus {
  PENDING_ACCEPT = 0,   // 待接单
  ACCEPTED = 1,          // 已接单
  IN_PROGRESS = 2,       // 进行中
  STATS_SUBMITTED = 3,   // 战绩已提交
  COMPLETED = 4,         // 已完成
  AUTO_CONFIRMED = 5,    // 自动确认
  SETTLED = 6,           // 已结算
  BOSS_CANCELLED = 7,    // 老板取消
  AUTO_CANCELLED = 8,    // 超时自动取消
  DISPUTE = 9,           // 纠纷中
  REFUNDED = 10,         // 已退款
  PARTIAL_REFUNDED = 11, // 部分退款
}

@Entity('order')
export class Order {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ length: 32, unique: true, comment: '订单编号' })
  orderNo: string;

  @Column({ type: 'bigint', comment: '游戏' })
  gameId: number;

  @Column({ type: 'bigint', comment: '老板(下单用户)' })
  bossId: number;

  @Column({ type: 'bigint', comment: '打手' })
  playerId: number;

  @Column({ type: 'tinyint', comment: '1-按时 2-按局' })
  pricingMode: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '单价' })
  unitPrice: number;

  @Column({ type: 'decimal', precision: 10, scale: 1, comment: '数量(小时数/局数)' })
  quantity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, comment: '总金额' })
  totalAmount: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, comment: '平台抽成' })
  platformFee: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, comment: '打手收入' })
  playerIncome: number;

  @Column({ type: 'tinyint', default: 1, comment: '1-立即 2-预约' })
  orderType: number;

  @Column({ type: 'datetime', nullable: true, comment: '预约时间' })
  scheduledAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '接单时间' })
  acceptedAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '开始时间' })
  startedAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '完成时间' })
  completedAt: Date;

  @Column({ type: 'datetime', nullable: true, comment: '接单截止时间' })
  expireAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '订单状态' })
  status: OrderStatus;

  @Column({ type: 'tinyint', default: 0, comment: '老板确认战绩 0-待确认 1-已确认 2-有异议' })
  bossConfirmed: number;

  @Column({ length: 200, nullable: true, comment: '取消原因' })
  cancelReason: string;

  @Column({ type: 'tinyint', nullable: true, comment: '1-老板 2-打手 3-系统超时' })
  cancelBy: number;

  @Column({ length: 500, nullable: true, comment: '备注' })
  remark: string;

  @CreateDateColumn({ comment: '下单时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
