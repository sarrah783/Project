import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ClientType, Company, Prisma, StatusClient } from '@prisma/client';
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
            type: true, 
            user: {
              select: {
                id: true,
                firstname: true,
                lastname: true,
                email: true,
              },
            },
            company: { 
              select: {
                id: true,
                legalName: true,
                tradeName: true,
                tradeRegistryNumber: true,
                taxIdentification: true,
                mainActivity: true,
                legalFormText: true,  
               shareCapital :true,                  
               commerceRegister :true,      
               taxOfficeCity  :true,       
               isNonResident :true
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
  }
  async updateClientType(userId: string, type: ClientType) {
    const client = await this.prisma.client.findUnique({
      where: { userId },
    });
  
    if (!client) {
      throw new NotFoundException(`Aucun client trouvé pour l'utilisateur ID ${userId}`);
    }
  
    return await this.prisma.client.update({
      where: { id: client.id },
      data: { type },
    });
  }
  

  async createCompany(userId: string, data: {
    legalName: string;
    tradeName: string;
    tradeRegistryNumber: string;
    shareCapital: string;
    taxIdentification: string;
    mainActivity: string;
    commerceRegister: string;
    taxOfficeCity: string;
    isNonResident: boolean;
    legalFormText: string;
  }) {

    const client = await this.prisma.client.findUnique({
      where: { userId },
    });
  
    if (!client) {
      throw new NotFoundException('Client not found');
    }

    if (client.type !== 'COMPANY') {
      throw new BadRequestException('Client is not of type COMPANY');
    }
  

    const company = await this.prisma.company.create({
      data: {
        ...data,
        clientId: client.id,
      },
    });
  
    return company;
  }
  async getLawyerProfileForClient(userId: string) {
    const client = await this.prisma.client.findUnique({
      where: { userId },
      select: {
        lawyer: {
          select: {
            id: true,
            userId: true
          }
        }
      }
    });

    if (!client) {
      throw new NotFoundException('Client not found');
    }

    if (!client.lawyer) {
      throw new NotFoundException('No lawyer associated with this client');
    }

    const lawyer = await this.prisma.lawyer.findUnique({
      where: { id: client.lawyer.id },
      include: {
        user: {
          select: {
            firstname: true,
            lastname: true,
            image: true,
          },
        },
        category: {
          select: {
            name: true,
          },
        },
        availability: {
          where: {
            date: {
              gte: new Date().toISOString() 
            }
          },
          orderBy: {
            date: 'asc'
          },
          select: {
            id: true,
            date: true,
            startTime: true,
            duration: true,
            type: true
          }
        }   
      },
    });

    if (!lawyer) {
      throw new NotFoundException('Lawyer details not found');
    }

    return {
      lawyerId: lawyer.id,
      userId: lawyer.userId,
      name: `${lawyer.user.firstname} ${lawyer.user.lastname}`,
      image: lawyer.user.image,
      category: lawyer.category?.name || null,
      description: lawyer.description,
      experience: lawyer.experience,
      availabilities: lawyer.availability.map(avail => ({
        id: avail.id,
        date: avail.date,
        startTime: avail.startTime,
        duration: avail.duration,
        type: avail.type
      })),
    };
  }
  async createRequestAppointment(data: {
    userId: string;
    lawyerId: string;
    availabilityId: string;
  }) {
    if (!data.userId) {
      throw new BadRequestException('User ID is required');
    }
    if (!data.lawyerId) {
      throw new BadRequestException('Lawyer ID is required');
    }
    if (!data.availabilityId) {
      throw new BadRequestException('Availability ID is required');
    }
    // Input validation
    if (!data.userId || !data.lawyerId || !data.availabilityId) {
      throw new BadRequestException('Missing required fields');
    }
    const client = await this.prisma.client.findUnique({
      where: { userId: data.userId },
    });
    if (!client) {
      throw new NotFoundException('Client not found');
    }

    const lawyer = await this.prisma.lawyer.findUnique({
      where: { id: data.lawyerId },
    });
    if (!lawyer) {
      throw new NotFoundException('Lawyer not found');
    }
  
    // Verify availability exists
    const availability = await this.prisma.availability.findUnique({
      where: { id: data.availabilityId },
    });
    if (!availability) {
      throw new NotFoundException('Availability not found');
    }
    return this.prisma.requestAppointment.create({
      data: {
        client: { connect: { id: client.id } },
        lawyer: { connect: { id: data.lawyerId } },
        availability: { connect: { id: data.availabilityId } },
        status: 'PENDING',
      },
      include: {
        client: {
          include: {
            user: {
              select: {
                firstname: true,
                lastname: true,
                email: true,
              },
            },
          },
        },
        availability: true,
      },
    });
  }
  async updateClientProfileByUserId(
    userId: string,
    updateData: {
      user?: {
        firstname?: string;
        lastname?: string;
        email?: string;
        password?: string;
        phone?: string;
      };
      client?: {
        cin?: string;
        dateOfBirth?: Date;
        address?: string;
        profession?: string;
      };
    },
    imageFile?: Express.Multer.File
  ) {
    return this.prisma.$transaction(async (prisma) => {
      const client = await prisma.client.findUnique({
        where: { userId },
        include: { user: true },
      });
  
      if (!client) {
        throw new NotFoundException('User is not a client');
      }
  
      const userUpdate: Prisma.UserUpdateInput = {
        ...updateData.user,
        ...(imageFile && {
          image: `/uploads/profiles/${imageFile.filename}`,
        }),
      };
  
      const clientUpdate: Prisma.ClientUpdateInput = {
        cin: updateData.client?.cin,
        dateOfBirth: updateData.client?.dateOfBirth,
        address: updateData.client?.address,
        profession: updateData.client?.profession,
      };
  
      await prisma.user.update({
        where: { id: userId },
        data: userUpdate,
      });
  
      return prisma.client.update({
        where: { id: client.id },
        data: clientUpdate,
        include: {
          user: true,
        },
      });
    });
  }
  
  
  async getClientProfileByUserId(userId: string) {
    try {
      const client = await this.prisma.client.findUnique({
        where: { userId },
        select: {
          cin: true,
          dateOfBirth: true,
          address: true,
          profession: true,
          user: {
            select: {
              id: true,
              firstname: true,
              lastname: true,
              email: true,
              password: true,
              phone: true,
              image: true,
            },
          },
          company: true,
        },
      });
  
      if (!client) {
        throw new NotFoundException('Client profile not found for this user');
      }
  
      return client;
    } catch (error) {
      console.error(`Failed to fetch client profile: ${error.message}`);
      throw new InternalServerErrorException('Failed to fetch client profile');
    }
  }  
  async getClientCases(userId: string) {
    const client = await this.prisma.client.findUnique({
      where: { userId },
      select: { id: true },
    });
  
    if (!client) {
      throw new NotFoundException('Client not found');
    }
  
    return this.prisma.case.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        numbercase: true,
        title: true,
        type: true,
        status: true,
        priority: true,
        description: true,
        createdAt: true,
        lawyer: {
          select: {
            user: {
              select: {
                firstname: true,
                lastname: true,
              },
            },
          },
        },
        procedures: {
          select: {
            id: true,
            title: true,
            amount: true,
            description: true,
            date: true,
            duration: true,
            status: true,
            invoice: {
              select: {
                id: true,
                invoiceNumber: true,
                amountExclTax: true,
                amountInclTax: true,
                vatRate: true,
                status: true,
                paymentMethod: true,
                createdAt: true,
              },
            },
          },
       
        },
      },
    });
  }
  
}
