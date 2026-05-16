import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Notification } from './notification.entity';

@Injectable()
export class NotificationService {
  constructor(
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  /**
   * 创建通知
   */
  async create(data: Partial<Notification>) {
    const notification = this.notificationRepository.create(data);
    return this.notificationRepository.save(notification);
  }

  /**
   * 获取通知列表
   */
  async findAll(userId: number, page = 1, size = 20) {
    const [items, total] = await this.notificationRepository.findAndCount({
      where: { userId },
      order: { createdAt: 'DESC' },
      skip: (page - 1) * size,
      take: size,
    });
    return { items, total, page, size };
  }

  /**
   * 标记已读
   */
  async markRead(id: number) {
    await this.notificationRepository.update(id, { isRead: 1 });
    return { success: true };
  }

  /**
   * 全部已读
   */
  async markAllRead(userId: number) {
    await this.notificationRepository.update({ userId, isRead: 0 }, { isRead: 1 });
    return { success: true };
  }

  /**
   * 获取未读数量
   */
  async getUnreadCount(userId: number) {
    return this.notificationRepository.count({ where: { userId, isRead: 0 } });
  }
}
