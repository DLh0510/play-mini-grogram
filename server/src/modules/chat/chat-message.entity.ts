import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
} from 'typeorm';

@Entity('chat_message')
export class ChatMessage {
  @PrimaryGeneratedColumn({ type: 'bigint' })
  id: number;

  @Column({ type: 'bigint', comment: '聊天室' })
  roomId: number;

  @Column({ type: 'bigint', comment: '发送者' })
  senderId: number;

  @Column({ type: 'tinyint', comment: '1-文字 2-图片 3-附件 4-系统消息' })
  msgType: number;

  @Column({ type: 'text', comment: '文字内容/图片URL/附件URL' })
  content: string;

  @CreateDateColumn({ comment: '创建时间' })
  createdAt: Date;
}
