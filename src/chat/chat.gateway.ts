import {
  SubscribeMessage,
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { ChatService } from './chat.service';
import { PrismaService } from 'src/prisma/prisma.service';
@WebSocketGateway(4002, {
  cors: {
    origin: 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  constructor(
    private readonly prisma: PrismaService,
    private readonly chatService: ChatService
  ) {}
  @WebSocketServer() server: Server;
  private connectedClients: Map<string, string> = new Map();
  async handleConnection(client: Socket) {
    console.log('Client connected:', client.id);
    const userId = client.handshake.query.userId as string;
    if (userId) {
      this.connectedClients.set(userId, client.id);
      console.log(`User ${userId} connected with socket ${client.id}`);
    }
  }
  async handleDisconnect(client: Socket) {
    console.log('Client disconnected:', client.id);
    for (const [userId, socketId] of this.connectedClients.entries()) {
      if (socketId === client.id) {
        this.connectedClients.delete(userId);
        console.log(`User ${userId} disconnected`);
        break;
      }
    }
  }
  @SubscribeMessage('joinRoom')
  async handleJoinRoom(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; userId: string }
  ) {
    const { roomId, userId } = data;
    
    try {
      const chatroom = await this.prisma.chatroom.findUnique({
        where: { id: roomId },
        include: {
          client: true,
          lawyer: true,
        },
      });
      if (!chatroom) {
        throw new Error('Chat room not found');
      }

      if (userId !== chatroom.client.userId && userId !== chatroom.lawyer.userId) {
        throw new Error('Unauthorized access to chat room');
      }
      client.join(roomId);
      this.connectedClients.set(userId, client.id);
      const messages = await this.prisma.message.findMany({
        where: { roomId },
        include: {
          sender: true,
          attachments: true
        },
        orderBy: {
          createdAt: 'asc',
        },
        take: 100, 
      });
      client.emit('messageHistory', messages);

      console.log(`User ${userId} joined room ${roomId} and received ${messages.length} messages`);
      
      return { success: true, roomId };
    } catch (error) {
      console.error(`Error joining room ${roomId}:`, error);
      client.emit('joinError', {
        message: error instanceof Error ? error.message : 'Failed to join room',
      });
      return { success: false, error: error.message };
    }
  }
  @SubscribeMessage('sendMessage')
  async handleNewMessage(
    @ConnectedSocket() client: Socket,
    @MessageBody()
    data: {
      roomId: string;
      senderId: string;
      content?: string;
      attachments?: Array<{
        url: string;
        name: string;
        type: string;
        size: number;
      }>;
    }
  ){
    const { roomId, senderId, content, attachments } = data;
  
    try {
      const chatroom = await this.prisma.chatroom.findUnique({
        where: { id: roomId },
        include: { client: true, lawyer: true },
      });
  
      if (!chatroom) throw new Error('Chat room not found');
      if (senderId !== chatroom.client.userId && senderId !== chatroom.lawyer.userId) {
        throw new Error('Unauthorized access to chat room');
      }
  
      // Créer le message
      const message = await this.prisma.message.create({
        data: {
          content,
          senderId,
          roomId,
          attachments: attachments ? {
            createMany: {
              data: attachments
            }
          } : undefined
        },
        include: {
          sender: true,
          attachments: true
        }
      });
  
      // Diffuser le message
      this.server.to(roomId).emit('newMessage', message);
  
      return { success: true, message };
    } catch (error) {
      console.error('Error sending message:', error);
      client.emit('error', { 
        message: error instanceof Error ? error.message : 'Failed to send message',
      });
      return { success: false, error: error.message };
    }
  }
  @SubscribeMessage('requestMoreMessages')
  async handleMoreMessagesRequest(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { roomId: string; oldestMessageId: string; limit?: number }
  ) {
    const { roomId, oldestMessageId, limit = 20 } = data;
    try {
      const userId = client.handshake.query.userId as string;
      const chatroom = await this.prisma.chatroom.findUnique({
        where: { id: roomId },
        include: {
          client: true,
          lawyer: true,
        },
      });
      if (!chatroom) {
        throw new Error('Chat room not found');
      }
      if (userId !== chatroom.client.userId && userId !== chatroom.lawyer.userId) {
        throw new Error('Unauthorized access to chat room');
      }
      const olderMessages = await this.prisma.message.findMany({
        where: {
          roomId,
          id: { lt: oldestMessageId },
        },
        include: {
          sender: true,
          attachments: true,
        },
        orderBy: {
          createdAt: 'desc', 
        },
        take: limit,
      });
      client.emit('olderMessages', olderMessages.reverse());
      
      return { success: true, count: olderMessages.length };
    } catch (error) {
      console.error('Error fetching more messages:', error);
      client.emit('historyError', {
        message: error instanceof Error ? error.message : 'Failed to load more messages',
      });
      return { success: false, error: error.message };
    }
  }
}
