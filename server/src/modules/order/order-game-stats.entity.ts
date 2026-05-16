import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('order_game_stats')
export class OrderGameStats {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '关联订单' })
  orderId: number;

  @Column({ type: 'bigint', comment: '打手' })
  playerId: number;

  @Column({ type: 'bigint', comment: '游戏' })
  gameId: number;

  @Column({ type: 'int', comment: '第几局' })
  roundNo: number;

  @Column({ length: 500, nullable: true, comment: '结算截图' })
  screenshotUrl: string;

  @Column({ length: 20, default: 'manual', comment: '数据来源: api/ocr/manual' })
  dataSource: string;

  @Column({ type: 'int', default: 0, comment: '击杀数' })
  kills: number;

  @Column({ type: 'int', default: 0, comment: '死亡数' })
  deaths: number;

  @Column({ type: 'int', default: 0, comment: '助攻数' })
  assists: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0, comment: 'KD 比' })
  kdRatio: number;

  @Column({ type: 'decimal', precision: 10, scale: 1, default: 0, comment: '伤害量' })
  damage: number;

  @Column({ type: 'int', default: 0, comment: '存活时间(秒)' })
  survivalTime: number;

  @Column({ type: 'int', default: 0, comment: '名次' })
  placement: number;

  @Column({ type: 'tinyint', default: 0, comment: '1-吃鸡/胜利 2-前5 3-前10 4-其他' })
  result: number;

  @Column({ type: 'json', nullable: true, comment: '游戏特有字段' })
  extraData: Record<string, any>;

  @Column({ type: 'tinyint', default: 0, comment: '0-待确认 1-确认 2-异议' })
  bossConfirmed: number;

  @Column({ type: 'datetime', nullable: true, comment: '确认时间' })
  confirmedAt: Date;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
