import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FolderService {
  constructor(private prisma: PrismaService) {}

  async createRootFolder(caseNumber: string, name: string, description?: string) {
    const decodedCaseNumber = decodeURIComponent(caseNumber);
    const existingCase = await this.prisma.case.findFirst({
      where: { numbercase: decodedCaseNumber }
    });
    
    if (!existingCase) {
      throw new NotFoundException(`Case with number ${decodedCaseNumber} not found`);
    }

    return this.prisma.folder.create({
      data: {
        name,
        description,
        case: { connect: { id: existingCase.id } },
      }
    });
  }

  async createSubfolder(parentFolderId: string, name: string, description?: string) {
    const parentFolder = await this.prisma.folder.findUnique({
      where: { id: parentFolderId },
      include: { case: true }
    });
    
    if (!parentFolder) {
      throw new NotFoundException(`Parent folder with ID ${parentFolderId} not found`);
    }

    return this.prisma.folder.create({
      data: {
        name,
        description,
        parent: { connect: { id: parentFolderId } },
        case: { connect: { id: parentFolder.case.id } },
      }
    });
  }

  async getFoldersByCase(caseNumber: string) {
    const decodedCaseNumber = decodeURIComponent(caseNumber);
    const existingCase = await this.prisma.case.findFirst({
      where: { numbercase: decodedCaseNumber }
    });

    if (!existingCase) {
      throw new NotFoundException(`Case with number ${decodedCaseNumber} not found`);
    }

    return this.prisma.folder.findMany({
      where: { caseId: existingCase.id },
      include: {
        parent: { select: { name: true } },
      }
    });
  }

  async createCaseDocument(data: {
    name: string;
    description?: string;
    url: string;
    type: string;
    size: number;
    caseNumber: string;
    folderId?: string;
  }) {
    const decodedCaseNumber = decodeURIComponent(data.caseNumber);
    const existingCase = await this.prisma.case.findFirst({
      where: { numbercase: decodedCaseNumber },
    });

    if (!existingCase) {
      throw new NotFoundException(`Case with number ${decodedCaseNumber} not found`);
    }

    return this.prisma.caseDocument.create({
      data: {
        name: data.name,
        description: data.description,
        url: data.url,
        type: data.type,
        size: data.size,
        case: { connect: { id: existingCase.id } },
        ...(data.folderId && { folder: { connect: { id: data.folderId } } }),
      },
      include: {
        case: true,
        folder: true,
      },
    });
  }

  async getCaseDocumentsByCase(caseNumber: string) {
    const decodedCaseNumber = decodeURIComponent(caseNumber);
    const existingCase = await this.prisma.case.findFirst({
      where: { numbercase: decodedCaseNumber },
    });

    if (!existingCase) {
      throw new NotFoundException(`Case with number ${decodedCaseNumber} not found`);
    }

    return this.prisma.caseDocument.findMany({
      where: { caseId: existingCase.id },
      include: {
        folder: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCaseDocumentsByFolder(folderId: string) {
    return this.prisma.caseDocument.findMany({
      where: { folderId },
      include: {
        case: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

async deleteCaseDocument(documentId: string) {

  const document = await this.prisma.caseDocument.findUnique({
    where: { id: documentId }
  });

  if (!document) {
    throw new NotFoundException(`Document with ID ${documentId} not found`);
  }


  try {
    const fs = require('fs').promises;
    const path = require('path');
    const filePath = path.join(__dirname, '..', '..', 'uploads', 'case-documents', document.url.split('/').pop());
    await fs.unlink(filePath);
  } catch (err) {
    console.error('Failed to delete file:', err);

  }


  return this.prisma.caseDocument.delete({
    where: { id: documentId }
  });
}
async deleteFolder(folderId: string) {
  const folder = await this.prisma.folder.findUnique({
    where: { id: folderId },
    include: {
      documents: true,
      subfolders: true
    }
  });
  
  if (!folder) {
    throw new NotFoundException(`Folder Not Found`);
  }


  for (const doc of folder.documents) {
    await this.deleteCaseDocument(doc.id); 
  }

 
  for (const subfolder of folder.subfolders) {
    await this.deleteFolder(subfolder.id);
  }

  return this.prisma.folder.delete({
    where: { id: folderId }
  });
}
async createProcedure(data: {
  title: string;
  amount: number;
  date: Date;
  description?: string;
  duration?: number;
  billable: boolean;
  urgent: boolean;
  maxDeadline?: number;
  caseNumber: string;
  manageSettingId: string; 
  assistantId?: string;
  participantIds?: string[];
}) {
  const decodedCaseNumber = decodeURIComponent(data.caseNumber);
  const existingCase = await this.prisma.case.findFirst({
    where: { numbercase: decodedCaseNumber },
  });

  if (!existingCase) {
    throw new NotFoundException(`Case with number ${decodedCaseNumber} not found`);
  }

  return this.prisma.procedure.create({
    data: {
      title: data.title,
      amount: data.amount,
      date: data.date,
      description: data.description,
      duration: data.duration,
      billable: data.billable,
      urgent: data.urgent,
      maxDeadline: data.maxDeadline,
      case: { connect: { id: existingCase.id } },
      manageSetting: { connect: { id: data.manageSettingId } }, 
      ...(data.assistantId && {
        assistant: { connect: { id: data.assistantId } },
      }),
      ...(data.participantIds && {
        participant: {
          connect: data.participantIds.map((id) => ({ id })),
        },
      }),
    },
  });
}

async getProceduresByCase(caseNumber: string) {
  const decodedCaseNumber = decodeURIComponent(caseNumber);
  const existingCase = await this.prisma.case.findFirst({
    where: { numbercase: decodedCaseNumber },
  });

  if (!existingCase) {
    throw new NotFoundException(`Case with number ${decodedCaseNumber} not found`);
  }

  return this.prisma.procedure.findMany({
    where: { caseId: existingCase.id },
    orderBy: { date: 'desc' },
  });
}

}