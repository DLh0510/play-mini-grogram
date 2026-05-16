import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('chat_room')
export class ChatRoom {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '关联订单' })
  orderId: number;

  @Column({ type: 'bigint', comment: '老板' })
  bossId: number;

  @Column({ type: 'bigint', comment: '打手' })
  playerId: number;

  @Column({ length: 200, nullable: true, comment: '最后一条消息预览' })
  lastMessage: string;

  @Column({ type: 'datetime', nullable: true, comment: '最后消息时间' })
  lastMessageAt: Date;

  @Column({ type: 'tinyint', default: 1, comment: '0-关闭 1-开启' })
  status: number;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
