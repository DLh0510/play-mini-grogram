import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('notification')
export class Notification {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '接收人' })
  userId: number;

  @Column({ length: 30, comment: '类型' })
  type: string;

  @Column({ length: 100, comment: '标题' })
  title: string;

  @Column({ length: 500, comment: '内容' })
  content: string;

  @Column({ type: 'json', nullable: true, comment: '扩展数据' })
  extraData: Record<string, any>;

  @Column({ type: 'tinyint', default: 0, comment: '是否已读' })
  isRead: number;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
