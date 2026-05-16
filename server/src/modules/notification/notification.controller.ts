import { Controller, Get, Put, Param, Query } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('notifications')
export class NotificationController {
  constructor(private notificationService: NotificationService) {}

  /**
   * 获取通知列表
   */
  @Get()
  async findAll(
    @CurrentUser('id') userId: number,
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.notificationService.findAll(userId, page, size);
  }

  /**
   * 标记已读
   */
  @Put(':id/read')
  async markRead(@Param('id') id: number) {
    return this.notificationService.markRead(id);
  }

  /**
   * 全部已读
   */
  @Put('read-all')
  async markAllRead(@CurrentUser('id') userId: number) {
    return this.notificationService.markAllRead(userId);
  }

  /**
   * 获取未读数量
   */
  @Get('unread-count')
  async getUnreadCount(@CurrentUser('id') userId: number) {
    return this.notificationService.getUnreadCount(userId);
  }
}
