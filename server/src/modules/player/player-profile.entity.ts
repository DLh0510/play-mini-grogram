import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../user/user.entity';

@Entity('player_profile')
export class PlayerProfile {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '关联用户' })
  userId: number;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column({ type: 'bigint', comment: '关联游戏' })
  gameId: number;

  @Column({ type: 'bigint', nullable: true, comment: '当前等级' })
  levelId: number;

  @Column({ length: 50, nullable: true, comment: '个人签名/标题' })
  title: string;

  @Column({ type: 'text', nullable: true, comment: '个人介绍' })
  intro: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, comment: '时薪(元)' })
  priceHourly: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, comment: '每局价格(元)' })
  pricePerGame: number;

  @Column({ type: 'tinyint', default: 3, comment: '1-按时 2-按局 3-都支持' })
  pricingMode: number;

  @Column({ type: 'int', default: 0, comment: '累计订单数' })
  totalOrders: number;

  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0, comment: '累计陪玩时长' })
  totalHours: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, comment: '胜率%' })
  winRate: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, comment: '平均 KD' })
  avgKd: number;

  @Column({ type: 'decimal', precision: 5, scale: 1, default: 0, comment: '场均击杀' })
  avgKills: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 100, comment: '好评率%' })
  goodRate: number;

  @Column({ type: 'int', default: 0, comment: '被投诉次数' })
  complaintCount: number;

  @Column({ type: 'tinyint', default: 0, comment: '是否需要押金' })
  depositRequired: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, comment: '押金金额' })
  depositAmount: number;

  @Column({ type: 'tinyint', default: 0, comment: '0-待审核 1-审核通过 2-审核拒绝 3-暂停接单' })
  status: number;

  @Column({ type: 'datetime', nullable: true, comment: '审核通过时间' })
  verifiedAt: Date;

  @Column({ type: 'tinyint', default: 0, comment: '0-离线 1-在线' })
  onlineStatus: number;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;

  @UpdateDateColumn({ comment: '更新时间' })
  updatedAt: Date;
}
