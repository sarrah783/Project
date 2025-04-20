import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { StatusClient } from '@prisma/client';
interface ClientRequestInput {
  lawyerId: string;
  userId: string;
  message: string;
}
interface UpdateRequestStatusInput {
  requestId: string;
  status: StatusClient;
}
@Injectable()
export class ClientService {
  constructor(private prisma: PrismaService) {}

  async getLawyerRequests(userId: string) {
    const requests = await this.prisma.clientRequest.findMany({
      where: {
        lawyer: {
          user: {
            id: userId,
          },
        },
        status: StatusClient.PENDING,
      },
      include: {
        client: {
          select: {
            id: true,
            user: {
              select: {
                id: true,
                firstname: true,
                lastname: true,
                email: true,
              },
            },
          },
        },
       
      },
    });
  
    return requests;
  }
  
  async updateRequestStatus({ requestId, status }: UpdateRequestStatusInput) {
    try {
      const request = await this.prisma.clientRequest.findUnique({
        where: { id: requestId },
      });

      if (!request) {
        throw new NotFoundException('Demande non trouvée.');
      }

      const updatedRequest = await this.prisma.clientRequest.update({
        where: { id: requestId },
        data: { status },
      });

      return updatedRequest;
    } catch (error) {
      throw new BadRequestException('Erreur lors de la mise à jour de la demande.');
    }
  }

 
  async sendClientRequest({
    lawyerId: userLawyerId,
    userId: userClientId,
    message,
  }: {
    lawyerId: string;
    userId: string;
    message: string;
  }) {
    if (!userClientId || !userLawyerId) {
      throw new BadRequestException('User ID and Lawyer ID are required');
    }
  
    const client = await this.prisma.client.findUnique({
      where: { userId: userClientId },
    });
  
    if (!client) {
      throw new NotFoundException('Client not found');
    }
    const lawyer = await this.prisma.lawyer.findUnique({
      where: { userId: userLawyerId },
    });
  
    if (!lawyer) {
      throw new NotFoundException('Lawyer not found');
    }
    const existingRequest = await this.prisma.clientRequest.findFirst({
      where: {
        clientId: client.id,
        lawyerId: lawyer.id,
      },
    });
  
    if (existingRequest) {
      throw new ConflictException('A request already exists between this client and lawyer');
    }
  
  
    const clientRequest = await this.prisma.clientRequest.create({
      data: {
        lawyerId: lawyer.id,
        clientId: client.id,
        message,
        status: StatusClient.PENDING,
      },
    });
  
    return clientRequest;
  }
  async getClientsForLawyer(userId: string) {
    const clientsWithRequests = await this.prisma.client.findMany({
      where: {
        requests: {
          some: {
            lawyer: {
              userId,
            },
            status: StatusClient.ACCEPTED,
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            firstname: true,
            lastname: true,
            email: true,
          },
        },
      },
    });

    const clientsWithoutRequests = await this.prisma.client.findMany({
      where: {
        requests: {
          none: {
            lawyer: {
              userId,
            },
          },
        },
      },
      include: {
        user: {
          select: {
            id: true,
            firstname: true,
            lastname: true,
            email: true,
          },
        },
      },
    });

    return [...clientsWithRequests, ...clientsWithoutRequests];
  }}
  