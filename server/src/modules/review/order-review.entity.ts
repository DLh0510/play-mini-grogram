import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('order_review')
export class OrderReview {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '关联订单' })
  orderId: number;

  @Column({ type: 'bigint', comment: '评价人' })
  reviewerId: number;

  @Column({ type: 'bigint', comment: '被评价人' })
  targetId: number;

  @Column({ type: 'tinyint', comment: '1-5 星' })
  rating: number;

  @Column({ type: 'json', nullable: true, comment: '标签数组' })
  tags: string[];

  @Column({ length: 500, nullable: true, comment: '文字评价' })
  content: string;

  @Column({ type: 'tinyint', default: 0, comment: '是否匿名' })
  isAnonymous: number;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
