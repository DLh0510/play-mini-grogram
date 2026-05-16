import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/ws/chat',
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(private chatService: ChatService) {}

  handleConnection(client: Socket) {
    console.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Client disconnected: ${client.id}`);
  }

  /**
   * 加入聊天室
   */
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number },
  ) {
    client.join(`room_${data.roomId}`);
    return { event: 'joinedRoom', data: { roomId: data.roomId } };
  }

  /**
   * 发送消息
   */
  @SubscribeMessage('sendMessage')
  async handleMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: {
      roomId: number;
      senderId: number;
      msgType: number;
      content: string;
    },
  ) {
    const message = await this.chatService.sendMessage(
      data.roomId,
      data.senderId,
      data.msgType,
      data.content,
    );

    this.server.to(`room_${data.roomId}`).emit('newMessage', message);
    return { event: 'messageSent', data: message };
  }

  /**
   * 离开聊天室
   */
  @SubscribeMessage('leaveRoom')
  async handleLeaveRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: number },
  ) {
    client.leave(`room_${data.roomId}`);
    return { event: 'leftRoom', data: { roomId: data.roomId } };
  }
}
