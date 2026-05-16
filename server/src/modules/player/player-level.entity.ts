import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('player_level')
export class PlayerLevel {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '关联游戏' })
  gameId: number;

  @Column({ length: 30, comment: '等级名称' })
  name: string;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, comment: '最低 KD' })
  minKd: number;

  @Column({ type: 'decimal', precision: 5, scale: 1, nullable: true, comment: '最低场均击杀' })
  minKills: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true, comment: '最低胜率%' })
  minWinRate: number;

  @Column({ type: 'int', default: 0, comment: '最少对局数' })
  minGames: number;

  @Column({ length: 500, nullable: true, comment: '等级图标' })
  iconUrl: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, comment: '最低定价' })
  priceFloor: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true, comment: '最高定价' })
  priceCeiling: number;

  @Column({ type: 'int', default: 0, comment: '排序' })
  sortOrder: number;

  @Column({ type: 'tinyint', default: 1, comment: '0-禁用 1-启用' })
  status: number;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
