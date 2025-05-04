import { BadRequestException, ConflictException, ForbiddenException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { Role, Document, Category, Prisma, CaseType, Client, User, Lawyer, ParticipantsType } from '@prisma/client';
import { hash } from 'argon2';
import { NotificationsGateway } from 'src/notification/notif.gateway';

@Injectable()
export class LawyerService {
  constructor(private prisma: PrismaService,
    private notificationsGateway: NotificationsGateway) {}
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
}async createClient(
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
    type: 'INDIVIDUAL' | 'COMPANY';
    company?: {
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
    };
  }
) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
  });

  if (!lawyer) {
    throw new NotFoundException('Avocat non trouvé');
  }

  const existingUser = await this.prisma.user.findFirst({
    where: {
      OR: [{ email: data.email }, ...(data.phone ? [{ phone: data.phone }] : [])],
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
        type: data.type,
        lawyerId: lawyer.id,
      },
    });

    if (data.type === 'COMPANY' && data.company) {
      await prisma.company.create({
        data: {
          legalName: data.company.legalName,
          tradeName: data.company.tradeName,
          tradeRegistryNumber: data.company.tradeRegistryNumber,
          shareCapital: data.company.shareCapital,
          taxIdentification: data.company.taxIdentification,
          mainActivity: data.company.mainActivity,
          commerceRegister: data.company.commerceRegister,
          taxOfficeCity: data.company.taxOfficeCity,
          isNonResident: data.company.isNonResident,
          legalFormText: data.company.legalFormText,
          clientId: client.id,
        },
      });
    }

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
    type?: 'INDIVIDUAL' | 'COMPANY';
    company?: {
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
    };
  }
) {
  const client = await this.prisma.client.findUnique({
    where: { id: clientId },
    include: {
      user: true,
      company: true,
    },
  });

  if (!client) {
    throw new NotFoundException('Client non trouvé');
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
      type: data.type,
    },
    include: { user: true },
  });

  if (data.type === 'COMPANY' && data.company) {
    if (client.company) {
  
      await this.prisma.company.update({
        where: { id: client.company.id },
        data: {
          legalName: data.company.legalName,
          tradeName: data.company.tradeName,
          tradeRegistryNumber: data.company.tradeRegistryNumber,
          shareCapital: data.company.shareCapital,
          taxIdentification: data.company.taxIdentification,
          mainActivity: data.company.mainActivity,
          commerceRegister: data.company.commerceRegister,
          taxOfficeCity: data.company.taxOfficeCity,
          isNonResident: data.company.isNonResident,
          legalFormText: data.company.legalFormText,
        },
      });
    } else {
   
      await this.prisma.company.create({
        data: {
          clientId: client.id,
          legalName: data.company.legalName,
          tradeName: data.company.tradeName,
          tradeRegistryNumber: data.company.tradeRegistryNumber,
          shareCapital: data.company.shareCapital,
          taxIdentification: data.company.taxIdentification,
          mainActivity: data.company.mainActivity,
          commerceRegister: data.company.commerceRegister,
          taxOfficeCity: data.company.taxOfficeCity,
          isNonResident: data.company.isNonResident,
          legalFormText: data.company.legalFormText,
        },
      });
    }
  }

  return updatedClient;
}
async createOffice(
  lawyerUserId: string,
  data: {
    name: string;
    taxNumber: string;
    fax?: string;
    mail: string;
    tel: string;
    bank: string;
    rib: string;
    agency: string;
    image?: string;
    address: {
      street?: string;
      city?: string;
      postalCode?: string;
      country?: string;
    };
  }
) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
  });

  if (!lawyer) {
    throw new NotFoundException("Avocat non trouvé");
  }

  const existingOffice = await this.prisma.office.findUnique({
    where: { lawyerId: lawyer.id },
  });

  if (existingOffice) {
    throw new ConflictException("Cet avocat possède déjà un bureau.");
  }

  if (!data.address) {
    throw new BadRequestException("L'adresse est requise pour créer un bureau.");
  }

  return this.prisma.$transaction(async (prisma) => {
    const address = await prisma.address.create({
      data: {
        street: data.address.street ?? null,
        city: data.address.city ?? null,
        postalCode: data.address.postalCode ?? null,
        country: data.address.country ?? null,
      },
    });

    const office = await prisma.office.create({
      data: {
        name: data.name,
        taxNumber: data.taxNumber,
        fax: data.fax,
        mail: data.mail,
        tel: data.tel,
        bank: data.bank,
        rib: data.rib,
        agency: data.agency,
        image: data.image,
        addressId: address.id,
        lawyerId: lawyer.id,
      },
    });

    return office;
  });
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
      status:true,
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
          type: true,
          cin: true,
          address: true,
          company: {
            select: {
              legalName: true,
              tradeName: true,
              tradeRegistryNumber: true,
              shareCapital: true,
              taxIdentification: true,
              mainActivity: true,
              commerceRegister: true,
              taxOfficeCity: true,
              isNonResident: true,
              legalFormText: true,
            },
          },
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
          createdAt: true,
        },
        orderBy: {
          date: 'desc',
        },
      },
    },
  });
  if (!caseData) {
    throw new Error("case not found");
  }
  return {
    title: caseData.title,
    description: caseData.description,
    nature: caseData.type,
    client: {
      name: `${caseData.client?.user?.firstname ?? ''} ${caseData.client?.user?.lastname ?? ''}`.trim(),
      address: caseData.client?.address,
      type: caseData.client?.type,
      cin: caseData.client?.cin,
      phone: caseData.client?.user?.phone,
      legalName: caseData.client?.company?.legalName,
      tradeName: caseData.client?.company?.tradeName,
      tradeRegistryNumber: caseData.client?.company?.tradeRegistryNumber,
      shareCapital: caseData.client?.company?.shareCapital,
      taxIdentification: caseData.client?.company?.taxIdentification,
      mainActivity: caseData.client?.company?.mainActivity,
      commerceRegister: caseData.client?.company?.commerceRegister,
      taxOfficeCity: caseData.client?.company?.taxOfficeCity,
      isNonResident: caseData.client?.company?.isNonResident,
      legalFormText: caseData.client?.company?.legalFormText,
    },
    notes: caseData.notes,
  };
}async createNote(data: {
  caseNumber: string;  
  content: string;
  isVisibleToClient?: boolean;
  relatedPerson?: string;
}) {
  const existingCase = await this.prisma.case.findUnique({
    where: { numbercase: data.caseNumber }, 
  });

  if (!existingCase) {
    throw new NotFoundException('Case not found');
  }

  return this.prisma.note.create({
    data: {
      content: data.content,
      date: new Date(),
      isVisibleToClient: data.isVisibleToClient ?? false,
      relatedPerson: data.relatedPerson ?? null,
      case: { connect: { id: existingCase.id } }, 
    },
  });
}
async updateNote(noteId: string, data: {
  content?: string;
  isVisibleToClient?: boolean;
  relatedPerson?: string;
}) {
  const existingNote = await this.prisma.note.findUnique({
    where: { id: noteId },
  });

  if (!existingNote) {
    throw new NotFoundException('Note not found');
  }

  return this.prisma.note.update({
    where: { id: noteId },
    data: {
      content: data.content ?? existingNote.content,
      isVisibleToClient: data.isVisibleToClient ?? existingNote.isVisibleToClient,
      relatedPerson: data.relatedPerson ?? existingNote.relatedPerson,
    },
  });
}
async deleteNote(noteId: string) {
  const existingNote = await this.prisma.note.findUnique({
    where: { id: noteId },
  });

  if (!existingNote) {
    throw new NotFoundException('Note introuvable');
  }

  return this.prisma.note.delete({
    where: { id: noteId },
  });
}
async getOfficesByUserId(userId: string) {
  try {
    const lawyer = await this.prisma.lawyer.findUnique({
      where: { userId },
      include: {
        office: {
          include: {
            address: true,
          },
        },
      },
    });

    if (!lawyer || !lawyer.office ) {
      throw new NotFoundException("Aucun bureau trouvé pour cet utilisateur.");
    }

    return lawyer.office;
  } catch (error) {
    console.error(`Erreur lors de la récupération des offices: ${error.message}`);
    throw new InternalServerErrorException("Échec de la récupération des bureaux.");
  }
}
async createAvailabilityByLawyer(
  lawyerUserId: string,
  data: {
    date: string;
    startTime: string;
    duration: number;
    type:string
  }
) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
  });
  if (!lawyer) {
    throw new NotFoundException("Lawyer not found");
  }
  const availability = await this.prisma.availability.create({
    data: {
      date: data.date,
      startTime: data.startTime,
      duration: data.duration,
    type:data.type
    },
  });
  return availability;
}
async getAvailabilityByLawyer(lawyerUserId: string) {

  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
    select: { id: true },
  });
  if (!lawyer) {
    throw new NotFoundException('Lawyer not found');
  }

  const availabilities = await this.prisma.availability.findMany({
    where: {
      lawyerId: lawyer.id,
    },
    orderBy: {
      date: 'asc',
    },
  });
  return availabilities;
}
async createAvailabilityByAssistant(
  assistantUserId: string,
  data: {
    date: string;
    startTime: string;
    duration: number;
    type:string
  }
) {

  const assistant = await this.prisma.assisstant.findUnique({
    where: { userId: assistantUserId },
    include: { lawyer: true },
  });

  if (!assistant) {
    throw new NotFoundException("Assistant not found");
  }


  if (!assistant.isActive) {
    throw new ForbiddenException("Assistant is not active");
  }
  if (!assistant.lawyer) {
    throw new NotFoundException("Linked lawyer not found");
  }

  const availability = await this.prisma.availability.create({
    data: {
     lawyerId: assistant.lawyer.id, 
      date: data.date,
      startTime: data.startTime,
      duration: data.duration,
      type:data.type
    },
  });

  return availability;
}

async createAppointment(
  lawyerUserId: string,
  data: {
    subject: string;
    Date: string;
    startTime: string;  
    description?: string;
    appointmentType: string;
    caseId?: string;
    duration?: number;
    visibleToClient?: boolean;
  }
) {

  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
  });
  if (!lawyer) {
    throw new NotFoundException("Lawyer not found");
  }

  let clientId = '';

  if (data.caseId) {
    const clientCase = await this.prisma.case.findUnique({
      where: { id: data.caseId },
      include: { client: true },
    });
  
    if (!clientCase) {
      throw new NotFoundException("Case not found");
    }
  
    const client = await this.prisma.client.findUnique({
      where: { id: clientCase.clientId }, 
      select: { userId: true },
    });
  
    if (!client || !client.userId) {
      throw new NotFoundException("Utilisateur associé au client introuvable");
    }
  
    clientId = client.userId; 
  }

  const appointment = await this.prisma.appointment.create({
    data: {
      subject: data.subject,
      Date: data.Date,
      stratTime: data.startTime, 
      description: data.description,
      lawyerId: lawyer.id,
      appointmentType: data.appointmentType,
      caseId: data.caseId,
      duration: data.duration || 30,
      visibleToClient: data.visibleToClient || false, 
    },
  });


  if (data.visibleToClient && clientId) {
    const notificationPayload = {
      title: 'Nouveau rendez-vous',
      body: `Votre avocat a programmé un rendez-vous pour le ${new Date(data.Date).toLocaleString("fr-FR")}`,
    };

    await this.notificationsGateway.notifyUser(clientId, notificationPayload);
  }

  return appointment;
}


async getAppointmentByLawyer(lawyerUserId: string) {

  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
    select: { id: true },
  });
  if (!lawyer) {
    throw new NotFoundException('Lawyer not found');
  }

  const appointments = await this.prisma.appointment.findMany({
    where: {
      lawyerId: lawyer.id,
    },
    include: {
      case: {
        select: {
          numbercase: true,
          title: true
        }
      }
    },
    orderBy: {
      Date: 'asc',
    },
  });
  return appointments;
}
async getAppointmentBydate(lawyerUserId: string) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
    select: { id: true },
  });
  if (!lawyer) {
    throw new NotFoundException('Lawyer not found');
  }
  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0); 

  const next7DaysDate = new Date();
  next7DaysDate.setDate(currentDate.getDate() + 7); 
  next7DaysDate.setHours(23, 59, 59, 999); 

  const currentDateString = currentDate.toISOString();
  const next7DaysDateString = next7DaysDate.toISOString();

  const appointments = await this.prisma.appointment.findMany({
    where: {
      lawyerId: lawyer.id,
      appointmentType: { in: ['online', 'inOffice'] }, 
      visibleToClient: true,
      Date: {
        gte: currentDateString,
        lte: next7DaysDateString, 
      },
    },
    include: {
      case: {
        select: {
          numbercase: true,
          title: true,
        },
      },
    },
    orderBy: {
      Date: 'asc', 
    },
  });

  return appointments;
}async updateAppointment(
  lawyerUserId: string,
  appointmentId: string,
  data: {
    subject?: string;
    Date?: string;
    startTime?: string;
    description?: string;
    appointmentType?: string;
    caseId?: string;
    duration?: number;
    visibleToClient?: boolean;
  }
) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
  });

  if (!lawyer) {
    throw new NotFoundException("Lawyer not found");
  }

  const existingAppointment = await this.prisma.appointment.findUnique({
    where: { id: appointmentId },
  });

  if (!existingAppointment || existingAppointment.lawyerId !== lawyer.id) {
    throw new NotFoundException("Appointment not found or unauthorized");
  }

  const caseId = data.caseId ?? existingAppointment.caseId;

  let clientId: string | undefined;
  if (caseId) {
    const clientCase = await this.prisma.case.findUnique({
      where: { id: caseId },
      include: { client: true },
    });

    if (!clientCase) {
      throw new NotFoundException("Case not found");
    }

    const client = await this.prisma.client.findUnique({
      where: { id: clientCase.clientId },
      select: { userId: true },
    });

    if (!client || !client.userId) {
      throw new NotFoundException("Utilisateur associé au client introuvable");
    }
    clientId = client.userId;
  }

  const updatedAppointment = await this.prisma.appointment.update({
    where: { id: appointmentId },
    data: {
      subject: data.subject,
      Date: data.Date,
      stratTime: data.startTime,
      description: data.description,
      appointmentType: data.appointmentType,
      caseId: data.caseId,
      duration: data.duration,
      visibleToClient: data.visibleToClient,
    },
  });


  const shouldNotify = data.visibleToClient ?? existingAppointment.visibleToClient;
  if (shouldNotify && clientId) {
    const notificationPayload = {
      title: 'Rendez-vous mis à jour',
      body: `Votre avocat a mis à jour un rendez-vous prévu pour le ${new Date(data.Date ?? updatedAppointment.Date).toLocaleString("fr-FR")}`,
    };

    await this.notificationsGateway.notifyUser(clientId, notificationPayload);
  }

  return updatedAppointment;
}
async updateStatusCase(
  lawyerUserId: string,
  caseId: string,
  newStatus: string
) {
  const lawyer = await this.prisma.lawyer.findUnique({
    where: { userId: lawyerUserId },
    select: { id: true },
  });

  if (!lawyer) {
    throw new NotFoundException('Lawyer not found');
  }

  const legalCase = await this.prisma.case.findUnique({
    where: { id: caseId },
  });

  if (!legalCase || legalCase.lawyerId !== lawyer.id) {
    throw new ForbiddenException("Unauthorized or case not found");
  }

  const updatedCase = await this.prisma.case.update({
    where: { id: caseId },
    data: { status: newStatus },
  });

  return updatedCase;
}

}