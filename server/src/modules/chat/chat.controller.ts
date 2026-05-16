import { Controller, Get, Query } from '@nestjs/common';
import { ChatService } from './chat.service';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@Controller('chat')
export class ChatController {
  constructor(private chatService: ChatService) {}

  /**
   * 获取聊天室列表
   */
  @Get('rooms')
  async getRooms(@CurrentUser('id') userId: number) {
    return this.chatService.getRooms(userId);
  }

  /**
   * 获取历史消息
   */
  @Get('messages')
  async getMessages(
    @Query('roomId') roomId: number,
    @Query('page') page?: number,
    @Query('size') size?: number,
  ) {
    return this.chatService.getMessages(roomId, page, size);
  }
}
