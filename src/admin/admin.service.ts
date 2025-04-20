import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {  ParticipantsType, Prisma } from '@prisma/client';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class AdminService {
constructor(private prisma: PrismaService) {}

async createCategory(data: Prisma.CategoryCreateInput) {
  return await this.prisma.category.create({
    data
  });
}
async getAllCategories(){
  return await this.prisma.category.findMany();
}
async updateCategory(id: string, data: Prisma.CategoryUpdateInput) {
  const existingCategory = await this.prisma.category.findUnique({ where: { id } });

  if (!existingCategory) {
    throw new NotFoundException(`Category with ID ${id} not found`);
  }

  return await this.prisma.category.update({
    where: { id },
    data,
  });
}
async deleteCategory(id: string) {
  const existingCategory = await this.prisma.category.findUnique({ where: { id } });

  if (!existingCategory) {
    throw new NotFoundException(`Category with ID ${id} not found`);
  }

  return await this.prisma.category.delete({
    where: { id },
  });
}
async createTribunal(data: Prisma.TribunalCreateInput) {
  return await this.prisma.tribunal.create({
    data: {
      ...data,
      address: data.address ? { create: data.address } : undefined
    }
  });
}

async getTribunal(id: string) {
  const tribunal = await this.prisma.tribunal.findUnique({
    where: { id },
    include: { address: true, courtrooms: true }
  });

  if (!tribunal) {
    throw new NotFoundException(`Tribunal with ID ${id} not found`);
  }

  return tribunal;
}

async getAllTribunals() {
  return this.prisma.tribunal.findMany({
      include: {
          address: true,
          courtrooms: true
      }
  });
}

async updateTribunal(id: string, data: Prisma.TribunalUpdateInput) {
  const existingTribunal = await this.prisma.tribunal.findUnique({ where: { id } });

  if (!existingTribunal) {
    throw new NotFoundException(`Tribunal with ID ${id} not found`);
  }

  return await this.prisma.tribunal.update({
    where: { id },
    data: {
      ...data,
      address: data.address 
        ? { upsert: { create: data.address as Prisma.AddressCreateInput, update: data.address as Prisma.AddressUpdateInput } }
        : undefined
    }
  });
}

async deleteTribunal(id: string) {
  const existingTribunal = await this.prisma.tribunal.findUnique({ 
    where: { id },
    include: { _count: { select: { courtrooms: true } } }
  });

  if (!existingTribunal) {
    throw new NotFoundException(`Tribunal with ID ${id} not found`);
  }

  if (existingTribunal._count.courtrooms > 0) {
    throw new NotFoundException('Cannot delete tribunal with existing courtrooms');
  }

  return await this.prisma.tribunal.delete({
    where: { id },
  });
}

async createCourtroom(data: {
  name: string;
  number: string;
  tribunalId: string;
  capacity?: number;
  features?: string[];
}) {

  const existingCourtroom = await this.prisma.courtroom.findFirst({
    where: {
      tribunalId: data.tribunalId,
      number: data.number
    }
  });

  if (existingCourtroom) {
    throw new ConflictException('A courtroom with this number already exists in this tribunal');
  }

  return await this.prisma.courtroom.create({
    data: {
      name: data.name,
      number: data.number,
      tribunalId: data.tribunalId,
      capacity: data.capacity,
      features: data.features || [], 
    }
  });
}

async getCourtroom(id: string) {
  const courtroom = await this.prisma.courtroom.findUnique({
    where: { id },
    include: { tribunal: { include: { address: true } } }
  });

  if (!courtroom) {
    throw new NotFoundException(`Courtroom with ID ${id} not found`);
  }

  return courtroom;
}
async getCourtroomsByTribunal(tribunalId: string) {
  const tribunalExists = await this.prisma.tribunal.findUnique({
    where: { id: tribunalId },
    select: { id: true }
  });

  if (!tribunalExists) {
    throw new NotFoundException(`Tribunal with ID ${tribunalId} not found`);
  }

  return await this.prisma.courtroom.findMany({
    where: { tribunalId },
    orderBy: [{ number: 'asc' }, { name: 'asc' }],
    include: {
      tribunal: {
        select: {
          name: true,
          address: {
            select: {
              city: true
            }
          }
        }
      }
    }
  });
}
async updateCourtroom(id: string, data: Prisma.CourtroomUpdateInput) {
  const existingCourtroom = await this.prisma.courtroom.findUnique({ where: { id } });

  if (!existingCourtroom) {
    throw new NotFoundException(`Courtroom with ID ${id} not found`);
  }

  if (data.number && data.number !== existingCourtroom.number) {
    const numberExists = await this.prisma.courtroom.findFirst({
      where: {
        tribunalId: existingCourtroom.tribunalId,
        number: data.number as string,
        NOT: { id }
      }
    });

    if (numberExists) {
      throw new ConflictException('A courtroom with this number already exists in this tribunal');
    }
  }

  return await this.prisma.courtroom.update({
    where: { id },
    data: {
      ...data,
      features: data.features || undefined
    }
  });
}

async deleteCourtroom(id: string) {
  const existingCourtroom = await this.prisma.courtroom.findUnique({ where: { id } });

  if (!existingCourtroom) {
    throw new NotFoundException(`Courtroom with ID ${id} not found`);
  }

  return await this.prisma.courtroom.delete({
    where: { id },
  });
}
async getAllCourtrooms() {
  return this.prisma.courtroom.findMany({
    include: {
      tribunal: true
    }
  });
}
async createParticipant(data: {
  type: ParticipantsType;
  name: string;
  role?: string;
  contact?: string;
  caseId?: string;
}) {
  return await this.prisma.participants.create({
    data: {
      type: data.type,
      name: data.name,
      role: data.role,
      contact: data.contact,
      caseId: data.caseId
    }
  });
}

async getParticipant(id: string) {
  const participant = await this.prisma.participants.findUnique({
    where: { id },
    include: { case: true }
  });

  if (!participant) {
    throw new NotFoundException(`Participant with ID ${id} not found`);
  }

  return participant;
}

async getParticipantsByCase(caseId: string) {
  // Vérifier que le case existe
  const caseExists = await this.prisma.case.findUnique({
    where: { id: caseId },
    select: { id: true }
  });

  if (!caseExists) {
    throw new NotFoundException(`Case with ID ${caseId} not found`);
  }

  return await this.prisma.participants.findMany({
    where: { caseId },
    orderBy: { createdAt: 'desc' },
    include: {
      case: {
        select: {
          title: true
        }
      }
    }
  });
}

async updateParticipant(
  id: string, 
  data: {
    type?: ParticipantsType;
    name?: string;
    role?: string;
    contact?: string;
    caseId?: string;
  }
) {
  const existingParticipant = await this.prisma.participants.findUnique({ 
    where: { id } 
  });

  if (!existingParticipant) {
    throw new NotFoundException(`Participant with ID ${id} not found`);
  }

  if (data.caseId) {
    const caseExists = await this.prisma.case.findUnique({
      where: { id: data.caseId },
      select: { id: true }
    });

    if (!caseExists) {
      throw new NotFoundException(`Case with ID ${data.caseId} not found`);
    }
  }

  return await this.prisma.participants.update({
    where: { id },
    data: {
      type: data.type,
      name: data.name,
      role: data.role,
      contact: data.contact,
      caseId: data.caseId
    }
  });
}

async deleteParticipant(id: string) {
  const existingParticipant = await this.prisma.participants.findUnique({ 
    where: { id } 
  });

  if (!existingParticipant) {
    throw new NotFoundException(`Participant with ID ${id} not found`);
  }

  return await this.prisma.participants.delete({
    where: { id }
  });
}

async getAllParticipants() {
  return this.prisma.participants.findMany({
    include: {
      case: {
        select: {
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
        }
      }
    },
    orderBy: [{ caseId: 'asc' }, { type: 'asc' }]
  });
}
async createLegalMatter(data: { name: string; courtrooms?: string[] }) {
  const existing = await this.prisma.legalMatter.findFirst({
    where: { name: data.name }
  });
  
  if (existing) {
    throw new ConflictException('Legal matter with this name already exists');
  }

  return await this.prisma.legalMatter.create({
    data: {
      name: data.name,
      courtrooms: data.courtrooms 
        ? { connect: data.courtrooms.map(id => ({ id })) }
        : undefined,
    },
    include: { courtrooms: true } 
  });
}

async getAllLegalMatters() {
  return await this.prisma.legalMatter.findMany({
    include: {
      courtrooms: {
        select: {
          id: true,
          name: true,
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

async deleteLegalMatter(id: string) {
  try {
    return await this.prisma.legalMatter.delete({
      where: { id },
      include: { courtrooms: true }
    });
  } catch (error) {
    if (error.code === 'P2025') {
      throw new NotFoundException('Legal matter not found');
    }
    throw error;
  }
}




}