import { BadRequestException, ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Role, Document, Category, Prisma, CaseType, Client, User, Lawyer, ParticipantsType } from '@prisma/client';
import { UpdateLawyerProfileDto } from './dto/profile.dto';
import { hash } from 'argon2';

@Injectable()
export class LawyerService {
  constructor(private prisma: PrismaService) {}
  async getLawyerProfileByUserId(userId: string) {
    try {
      const lawyer = await this.prisma.lawyer.findUnique({
        where: { userId },
        include: {
          user: {
            select: {
              id: true,
              firstname: true,
              lastname: true,
              email: true,
              phone: true,
              image: true
            }
          },
          category: true
        }
      });
  
      if (!lawyer) {
        throw new NotFoundException('Lawyer profile not found for this user');
      }
  
      return {
        ...lawyer,
        categoryId: lawyer.category?.id || null
      };
    } catch (error) {
     `Failed to fetch lawyer profile: ${error.message}`;
      throw new InternalServerErrorException('Failed to fetch profile');
    }
  }
  async updateLawyerProfileByUserId(
    userId: string,
    updateData: {
      user?: {
        firstname?: string;
        lastname?: string;
        email?: string;
        phone?: string;
      };
      lawyer?: {
        description?: string;
        website?: string;
        licenseNumber?: string;
        experience?:string;
        categoryId?: string;
      };
    },
    imageFile?: Express.Multer.File
  ) {
    return this.prisma.$transaction(async (prisma) => {
      const lawyer = await prisma.lawyer.findUnique({
        where: { userId },
        include: { user: true }
      });
  
      if (!lawyer) {
        throw new NotFoundException('User is not a lawyer');
      }
      const userUpdate: Prisma.UserUpdateInput = {
        ...updateData.user,
        ...(imageFile && { 
          image: `/uploads/profiles/${imageFile.filename}`
        })
      };
      const lawyerUpdate: Prisma.LawyerUpdateInput = {
        description: updateData.lawyer?.description,
        website: updateData.lawyer?.website,
        licenseNumber: updateData.lawyer?.licenseNumber,
        experience: updateData.lawyer?.experience,
        ...(updateData.lawyer?.categoryId && {
          category: { connect: { id: updateData.lawyer.categoryId } }
        })
      };
      await prisma.user.update({
        where: { id: userId },
        data: userUpdate
      });
  
      return prisma.lawyer.update({
        where: { id: lawyer.id },
        data: lawyerUpdate,
        include: {
          user: true,
          category: true
        }
      });
    });
  }
  async getLawyerDocuments(lawyerId: string) {
    const documents = await this.prisma.document.findMany({
      where: { lawyerId },
      orderBy: { createdAt: 'desc' }
    });
    return documents || [];
  }async updateLawyer(
  id: string,
  userData: {
    firstname?: string;
    lastname?: string;
    email?: string;
    phone?: string;
  },
  lawyerData: {
    description?: string;
    licenseNumber?: string;
    website?: string;
    categoryId?: string;
    price?: number;
    experience?: string;
    status?: string;
  },
  image?: Express.Multer.File
) {
  const existingLawyer = await this.prisma.lawyer.findUnique({
    where: { id },
    include: { user: true }
  });

  if (!existingLawyer) {
    throw new NotFoundException(`Lawyer with ID ${id} not found`);
  }
  const updatedUserData: Prisma.UserUpdateInput = {
    firstname: userData.firstname,
    lastname: userData.lastname,
    email: userData.email,
    phone: userData.phone,
  };

  if (image) {
    updatedUserData.image = `/uploads/profiles/${image.filename}`;
  }


  const updatedLawyerData: Prisma.LawyerUpdateInput = {
    description: lawyerData.description,
    licenseNumber: lawyerData.licenseNumber,
    website: lawyerData.website,
    experience: lawyerData.experience,
    status: lawyerData.status,
    category: lawyerData.categoryId ? {
      connect: { id: lawyerData.categoryId }
    } : undefined,
  };
  const [updatedUser, updatedLawyer] = await this.prisma.$transaction([
    this.prisma.user.update({
      where: { id: existingLawyer.userId },
      data: updatedUserData,
    }),
    this.prisma.lawyer.update({
      where: { id },
      data: updatedLawyerData,
      include: {
        category: true,
        user: {
          select: {
            firstname: true,
            lastname: true,
            email: true,
            phone: true,
            image: true
          }
        }
      }
    })
  ]);

  return {
    ...updatedLawyer,
    user: updatedUser
  };
} 
async createAssistant(
  lawyerUserId: string,
  data: {
    firstname: string;
    lastname: string;
    email: string;
    phone?: string;
    password: string;
  }
) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: {
      userId: lawyerUserId,
    },
  });

  if (!lawyer) {
    throw new NotFoundException("L'utilisateur n'est pas un avocat ou n'existe pas");
  }

  const existingUser = await this.prisma.user.findFirst({
    where: {
      OR: [
        { email: data.email },
        { phone: data.phone },
      ],
    },
  });

  if (existingUser) {
    throw new ConflictException('Email ou téléphone déjà utilisé');
  }

  const hashedPassword = await hash(data.password);

  const assistantUser = await this.prisma.user.create({
    data: {
      firstname: data.firstname,
      lastname: data.lastname,
      email: data.email,
      phone: data.phone,
      password: hashedPassword,
      role: 'ASSISSTANT',
    },
  });

  const assistant = await this.prisma.assisstant.create({
    data: {
      userId: assistantUser.id,
      lawyerId: lawyer.id,
    },
    include: {
      user: true,
    },
  });

  return assistant;
}



async getLawyerAssistants(userId: string) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId },
    select: { id: true },
  });
  if (!lawyer) {
    throw new Error('Lawyer not found for this user');
  }

  return this.prisma.assisstant.findMany({
    where: { lawyerId: lawyer.id },
    include: {
      user: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
          email: true,
          phone: true,
          image: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
}

async updateAssistant(
  assistantId: string,
  data: {
    firstname?: string;
    lastname?: string;
    email?: string;
    phone?: string;
  }
) {
  const assistant = await this.prisma.assisstant.findUnique({
    where: { id: assistantId },
    include: { user: true },
  });

  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }

  const updatedUser = await this.prisma.user.update({
    where: { id: assistant.userId },
    data: {
      ...data,
    },
  });

  return {
    ...assistant,
    user: updatedUser,
  };
}


async toggleAssistantStatus(assistantId: string) {
  const assistant = await this.prisma.assisstant.findUnique({
    where: { id: assistantId },
  });

  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }

  return this.prisma.assisstant.update({
    where: { id: assistantId },
    data: {
      isActive: !assistant.isActive,
    },
  });
}
async deleteAssistant(assistantId: string) {
  const assistant = await this.prisma.assisstant.findUnique({
    where: { id: assistantId },
  });

  if (!assistant) {
    throw new NotFoundException('Assistant not found');
  }

  return this.prisma.$transaction([
    this.prisma.assisstant.delete({ where: { id: assistantId } }),
    this.prisma.user.delete({ where: { id: assistant.userId } }),
  ]);
}async getAllProfileLawyers() {
  try {
    const lawyers = await this.prisma.lawyer.findMany({
      include: {
        user: {
          select: {
            id:true,
            firstname: true,
            lastname: true,
            image: true,
          },
        },
        category: { 
          select: {
            id: true,
            name: true, 
          }
        }
      },
    });

    return lawyers.map((lawyer) => ({
      id:lawyer.user.id,
      firstname: lawyer.user.firstname,
      lastname: lawyer.user.lastname,
      image: lawyer.user.image,
      description: lawyer.description,
      experience: lawyer.experience,
      category: lawyer.category, 
      categoryId: lawyer.category?.id || null, 
    }));
  } catch (error) {
    console.error('Error fetching lawyers:', error);
    throw new InternalServerErrorException('Failed to fetch all lawyers profiles');
  }
}async createclient(
  lawyerUserId: string,
  data: {
    firstname: string;
    lastname: string;
    email: string;
    phone?: string;
    password: string;
    cin?: string;
    dateOfBirth?: string;
    address?: string;
    profession?: string;
  }
) {
 
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
  });

  if (!lawyer) {
    throw new NotFoundException("Avocat non trouvé");
  }

 
  const existingUser = await this.prisma.user.findFirst({
    where: { 
      OR: [
        { email: data.email },
        ...(data.phone ? [{ phone: data.phone }] : [])
      ] 
    },
  });

  if (existingUser) {
    throw new ConflictException('Email ou téléphone déjà utilisé');
  }
  const hashedPassword = await hash(data.password);
  return this.prisma.$transaction(async (prisma) => {
    const clientUser = await prisma.user.create({
      data: {
        firstname: data.firstname,
        lastname: data.lastname,
        email: data.email,
        phone: data.phone,
        password: hashedPassword,
        role: 'CLIENT',
      },
    });

    const client = await prisma.client.create({
      data: {
        userId: clientUser.id,
        cin: data.cin,
         dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : null, 
        address: data.address,
        profession: data.profession,
        lawyerId: lawyer.id 
      },
      include: {
        user: true,
        lawyer: true
      }
    });

    return client;
  });
}


async updateClient(
  clientId: string,
  data: {
    firstname?: string;
    lastname?: string;
    email?: string;
    phone?: string;
    cin?: string;
    dateOfBirth?: Date;
    address?: string;
    profession?: string;
  }
) {
  const client = await this.prisma.client.findUnique({
    where: { id: clientId },
    include: { user: true },
  });

  if (!client) {
    throw new NotFoundException('Client not found');
  }

  const updatedUser = await this.prisma.user.update({
    where: { id: client.userId },
    data: {
      firstname: data.firstname,
      lastname: data.lastname,
      email: data.email,
      phone: data.phone,
    },
  });

  const updatedClient = await this.prisma.client.update({
    where: { id: client.id },
    data: {
      cin: data.cin,
      dateOfBirth: data.dateOfBirth,
      address: data.address,
      profession: data.profession,
    },
    include: { user: true },
  });

  return updatedClient;
}
async getClientsByLawyer(userId: string) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId },
    select: { id: true }
  });

  if (!lawyer) {
    throw new NotFoundException('Lawyer not found for this user');
  }


  const clientsWithAcceptedRequest = await this.prisma.client.findMany({
    where: {
      requests: {
        some: {
          lawyerId: lawyer.id,
          status: 'ACCEPTED'
        }
      }
    },
    include: {
      user: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
          email: true,
          phone: true
        }
      },
      requests: {
        where: {
          lawyerId: lawyer.id,
          status: 'ACCEPTED'
        },
        select: {
          status: true
        }
      }
    }
  });


  const clientsWithoutRequest = await this.prisma.client.findMany({
    where: {
      lawyerId: lawyer.id,
      requests: {
        none: {
          lawyerId: lawyer.id
        }
      }
    },
    include: {
      user: {
        select: {
          id: true,
          firstname: true,
          lastname: true,
          email: true,
          phone: true
        }
      }
    }
  });


  const formattedClients = [
    ...clientsWithAcceptedRequest.map(client => ({
      ...client,
      requestStatus: 'ACCEPTED' as const,
      dateOfBirth: client.dateOfBirth?.toISOString().split('T')[0] || ''
    })),
    ...clientsWithoutRequest.map(client => ({
      ...client,
      requestStatus: 'NO_REQUEST' as const,
      dateOfBirth: client.dateOfBirth?.toISOString().split('T')[0] || ''
    }))
  ];

  return formattedClients.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}
async createCase(
  lawyerUserId: string,
  data: {
    numbercase: string;
    title: string;
    description?: string;
    legalMatterName: string;
    type: CaseType;
    intervention?: string;
    priority?: string;
    clientEmail: string;
    lawyeradvEmail?: string;
    clientadvEmail?: string;
    participants?: string[]; 
  }
) {

  const legalMatter = await this.prisma.legalMatter.findFirst({
    where: { name: data.legalMatterName }
  });

  if (!legalMatter) {
    throw new NotFoundException('Legal matter not found');
  }


  const client = await this.prisma.client.findFirst({
    where: { user: { email: data.clientEmail } },
    include: { user: true }
  });

  if (!client) {
    throw new NotFoundException('Client not found');
  }


  const lawyer = await this.prisma.lawyer.findFirst({
    where: { userId: lawyerUserId },
    include: { user: true }
  });

  if (!lawyer) {
    throw new NotFoundException('Lawyer not found');
  }

 
  let lawyerAdv: (Lawyer & { user: User }) | null = null;
  if (data.lawyeradvEmail) {
    lawyerAdv = await this.prisma.lawyer.findFirst({
      where: { user: { email: data.lawyeradvEmail } },
      include: { user: true }
    });
  }

  let clientAdv: (Client & { user: User }) | null = null;
  if (data.clientadvEmail) {
    clientAdv = await this.prisma.client.findFirst({
      where: { user: { email: data.clientadvEmail } },
      include: { user: true }
    });
  }

  const existingParticipants = data.participants?.length
    ? await this.prisma.participants.findMany({
        where: { id: { in: data.participants } }
      })
    : [];

  if (data.participants?.length && existingParticipants.length !== data.participants.length) {
    const missingIds = data.participants.filter(
      id => !existingParticipants.some(p => p.id === id)
    );
    throw new NotFoundException(
      `Participants not found: ${missingIds.join(', ')}`
    );
  }


  const newCase = await this.prisma.case.create({
    data: {
      numbercase: data.numbercase,
      title: data.title,
      description: data.description,
      type: data.type,
      intervention: data.intervention,
      priority: data.priority || 'MEDIUM',
      legalMatter: { connect: { id: legalMatter.id } },
      client: { connect: { id: client.id } },
      lawyer: { connect: { id: lawyer.id } },
      lawyeradv: lawyerAdv?.user 
        ? `${lawyerAdv.user.firstname} ${lawyerAdv.user.lastname}` 
        : null,
      lawyerAdvRef: lawyerAdv 
        ? { connect: { id: lawyerAdv.id } } 
        : undefined,
      clientadv: clientAdv?.user 
        ? `${clientAdv.user.firstname} ${clientAdv.user.lastname}` 
        : null,
      clientAdvRef: clientAdv 
        ? { connect: { id: clientAdv.id } } 
        : undefined,
      participants: {
        connect: existingParticipants.map(p => ({ id: p.id }))
      }
    },
    include: {
      legalMatter: true,
      client: { include: { user: true } },
      lawyer: { include: { user: true } },
      lawyerAdvRef: { include: { user: true } },
      clientAdvRef: { include: { user: true } },
      participants: true
    }
  });

  return newCase;
}
async getSimplifiedCases(userId: string) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId },
    select: { id: true }
  });

  if (!lawyer) {
    throw new NotFoundException('Lawyer not found');
  }

  return this.prisma.case.findMany({
    where: { lawyerId: lawyer.id },
    select: {
      id:true,
      numbercase: true,
      type: true,
      title: true,
      client: {
        select: {
          user: {
            select: {
              firstname: true,
              lastname: true
            }
          }
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}
async getCaseByNumbercase(numbercase: string) {
  const caseData = await this.prisma.case.findUnique({
    where: {
      numbercase,
    },
    select: {
      id: true,
      numbercase: true,
      title: true,
      description: true,
      type: true,
      client: {
        select: {
          cin: true,
          address: true,
          user: {
            select: {
              firstname: true,
              lastname: true,
              phone: true,
            },
          },
        },
      },
      notes: {
        select: {
          id: true,
          content: true,
          date: true,
          isVisibleToClient: true,
          relatedPerson: true,
        },
        orderBy: {
          date: 'desc',
        },
      },
    },
  });

  if (!caseData) {
    throw new Error("Dossier introuvable");
  }

  return {
    title: caseData.title,
    description: caseData.description,
    nature: caseData.type,
    client: {
      name: `${caseData.client?.user?.firstname ?? ''} ${caseData.client?.user?.lastname ?? ''}`.trim(),
      address: caseData.client?.address,
      cin: caseData.client?.cin,
      phone: caseData.client?.user?.phone,
    },
    notes: caseData.notes,
  };
}

}