import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ChatRoom } from './chat-room.entity';
import { ChatMessage } from './chat-message.entity';

@Injectable()
export class ChatService {
  constructor(
    @InjectRepository(ChatRoom)
    private roomRepository: Repository<ChatRoom>,
    @InjectRepository(ChatMessage)
    private messageRepository: Repository<ChatMessage>,
  ) {}

  /**
   * 创建聊天室
   */
  async createRoom(orderId: number, bossId: number, playerId: number) {
    const room = this.roomRepository.create({ orderId, bossId, playerId });
    return this.roomRepository.save(room);
  }

  /**
   * 获取聊天室
   */
  async getRoom(orderId: number) {
    return this.roomRepository.findOne({ where: { orderId } });
  }

  /**
   * 获取用户聊天室列表
   */
  async getRooms(userId: number) {
    return this.roomRepository
      .createQueryBuilder('r')
      .where('r.bossId = :userId OR r.playerId = :userId', { userId })
      .orderBy('r.lastMessageAt', 'DESC')
      .getMany();
  }

  /**
   * 发送消息
   */
  async sendMessage(roomId: number, senderId: number, msgType: number, content: string) {
    const message = this.messageRepository.create({ roomId, senderId, msgType, content });
    const saved = await this.messageRepository.save(message);

    // 更新聊天室最后消息
    await this.roomRepository.update(roomId, {
      lastMessage: content.substring(0, 200),
      lastMessageAt: new Date(),
    });

    return saved;
  }

  /**
   * 获取历史消息
   */
  async getMessages(roomId: number, page = 1, size = 50) {
    const [items, total] = await this.messageRepository.findAndCount({
      where: { roomId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items: items.reverse(), total, page, size };
  }
}
