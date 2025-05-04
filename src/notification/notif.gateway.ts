import {
    WebSocketGateway,
    WebSocketServer,
    OnGatewayConnection,
    OnGatewayDisconnect,
  } from '@nestjs/websockets';
  import { Server, Socket } from 'socket.io';
  import { Injectable, Logger } from '@nestjs/common';
  @WebSocketGateway(4003, {
    cors: {
      origin: 'http://localhost:3000',
      methods: ['GET', 'POST'],
      credentials: true,
    },
  })

  @Injectable()
  export class NotificationsGateway implements OnGatewayConnection, OnGatewayDisconnect {
    @WebSocketServer() server: Server;
    private readonly logger = new Logger(NotificationsGateway.name);
  
    private connectedClients: Map<string, string> = new Map(); // userId => socketId
  
    handleConnection(client: Socket) {
      const userId = client.handshake.query.userId as string;
      if (userId) {
        this.connectedClients.set(userId, client.id);
        this.logger.log(`User ${userId} connected with socket ${client.id}`);
      } else {
        this.logger.warn(`Connection without userId: ${client.id}`);
      }
    }
  
    handleDisconnect(client: Socket) {
      for (const [userId, socketId] of this.connectedClients.entries()) {
        if (socketId === client.id) {
          this.connectedClients.delete(userId);
          this.logger.log(`User ${userId} disconnected`);
          break;
        }
      }
    }
    /**
     * Envoie une notification à un utilisateur spécifique via son socket ID.
     * @param userId - L'ID de l'utilisateur à notifier
     * @param payload - Le contenu de la notification (titre, message, etc.)
     */
    async notifyUser(userId: string, payload: { title: string; body: string }) {
      const socketId = this.connectedClients.get(userId);
      if (socketId) {
        this.server.to(socketId).emit('notification', payload);
        this.logger.log(`Notification envoyée à l'utilisateur ${userId}`);
      } else {
        this.logger.warn(`Utilisateur ${userId} non connecté, notification ignorée`);
      }
    }
  }