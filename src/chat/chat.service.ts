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
  
      if (user?.client) {
        const chatrooms = await this.prisma.chatroom.findMany({
          where: { clientId: user.client.id },
          include: {
            lawyer: { include: { user: true } },
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
              include: { attachments: true }
            }
          }
        });
  
        return chatrooms.map(chat => ({
          id: chat.id,
          name: `${chat.lawyer.user.firstname} ${chat.lawyer.user.lastname}`,
          avatar: chat.lawyer.user.image,
          lastMessage: chat.messages[0]?.content ?? null,
          attachments: chat.messages[0]?.attachments ?? []
        }));
      }
  
      if (user?.lawyer) {
        const chatrooms = await this.prisma.chatroom.findMany({
          where: { lawyerId: user.lawyer.id },
          include: {
            client: { include: { user: true } },
            messages: {
              take: 1,
              orderBy: { createdAt: 'desc' },
              include: { attachments: true }
            }
          }
        });
  
        return chatrooms.map(chat => ({
          id: chat.id,
          name: `${chat.client.user.firstname} ${chat.client.user.lastname}`,
          avatar: chat.client.user.image,
          lastMessage: chat.messages[0]?.content ?? null,
          attachments: chat.messages[0]?.attachments ?? []
        }));
      }
  
      return [];
    } catch (error) {
      console.error('Error in getChatroomsForUser:', error);
      throw error;
    }
  }
  
  
  async createChatroom(userId: string, clientId: string) {
    try {

      if (!userId || !clientId) {
        throw new Error("userId and clientId are required");
      }
  
      const client = await this.prisma.client.findUnique({
        where: { id: clientId },
      });
  
      if (!client) {
        throw new Error(`Client not found for id: ${clientId}`);
      }
  
      // 3. Trouver l'avocat à partir du userId
      const lawyer = await this.prisma.lawyer.findUnique({
        where: { userId },
      });
  
      if (!lawyer) {
        throw new Error(`Lawyer not found for userId: ${userId}`);
      }
  
      // 4. Vérifier si un chatroom existe déjà
      const existingChatroom = await this.prisma.chatroom.findFirst({
        where: {
          clientId: client.id,
          lawyerId: lawyer.id,
        },
      });
  
      if (existingChatroom) {
        return existingChatroom;
      }
  
      // 5. Créer un nouveau chatroom
      return await this.prisma.chatroom.create({
        data: {
          clientId: client.id,
          lawyerId: lawyer.id,
        },
        include: {
          client: { include: { user: true } },
          lawyer: { include: { user: true } },
        },
      });
  
    } catch (error: any) {
      console.error("Chatroom creation failed:", {
        userId,
        clientId,
        error: {
          message: error.message,
          stack: error.stack,
        },
      });
      throw new Error(`Failed to create chatroom: ${error.message}`);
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
  }
}
