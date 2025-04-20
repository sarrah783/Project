import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}
  async getChatroomsForUser(userId: string) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: userId },
        include: { client: true, lawyer: true }
      });
  
      console.log('Fetched user:', user);
  
      if (user?.client) {
        console.log('Fetching chatrooms for client:', user.client.id);
        return this.prisma.chatroom.findMany({
          where: { clientId: user.client.id },
          include: {
            lawyer: { include: { user: true } },
            messages: { take: 1, orderBy: { createdAt: 'desc' } }
          }
        });
      } else if (user?.lawyer) {
        console.log('Fetching chatrooms for lawyer:', user.lawyer.id);
        return this.prisma.chatroom.findMany({
          where: { lawyerId: user.lawyer.id },
          include: {
            client: { include: { user: true } },
            messages: { take: 1, orderBy: { createdAt: 'desc' } }
          }
        });
      }
  
      console.log('No client or lawyer found for user');
      return [];
    } catch (error) {
      console.error('Error in getChatroomsForUser:', error);
      throw error; 
    }
  }
  


  async createChatroom(userId: string, lawyerId: string): Promise<{
    id: string;
    lawyerId: string;
    clientId: string;
    createdAt: Date;
    updatedAt: Date;
  }> {
    try {
      const client = await this.prisma.client.findUnique({
        where: { userId },
      });

      if (!client) {
        throw new Error("Client not found for the user.");
      }

      if (client.userId !== userId) {
        throw new Error("User ID does not match client.");
      }

      const clientId = client.id; 
      const existingChatroom = await this.prisma.chatroom.findFirst({
        where: {
          clientId,
          lawyerId,
        },
      });
      if (existingChatroom) {
        return existingChatroom;
      }
      return this.prisma.chatroom.create({
        data: {
          clientId,
          lawyerId,
        },
        include: {
          client: { include: { user: true } },
          lawyer: { include: { user: true } },
        },
      });
    } catch (error) {
      console.error(error);
      throw new Error("Error while creating chatroom.");
    }
  }
  async getFullChatroom(roomId: string, userId: string) {

    const chatroom = await this.prisma.chatroom.findUnique({
      where: { id: roomId },
      include: {
        client: { include: { user: true } },
        lawyer: { include: { user: true } },
      },
    });

    if (!chatroom) {
      throw new Error('Chat room not found');
    }

    if (userId !== chatroom.client.userId && userId !== chatroom.lawyer.userId) {
      throw new Error('Unauthorized access to chat room');
    }
    const messages = await this.prisma.message.findMany({
      where: { roomId },
      include: { sender: true },
      orderBy: { createdAt: 'asc' },
    });
    return {
      ...chatroom,
      messages,
    };
  }}