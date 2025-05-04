import { Body, Controller, Post,Get,Delete,  Param, MaxFileSizeValidator, FileTypeValidator, ParseFilePipe, UploadedFile, UseInterceptors, BadRequestException } from '@nestjs/common';

import { FolderService } from './folder.service';
import { CreateFolderDto, CreateProcedureDto } from './dto/folder.dto';
import { diskStorage } from 'multer';
import { FileInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';

@Controller('folder')
export class FolderController {
  constructor(private readonly folderService: FolderService) {}
  @Post('root/:caseNumber')
  async createRootFolder(
    @Param('caseNumber') caseNumber: string,
    @Body() dto: CreateFolderDto
  ) {
    return this.folderService.createRootFolder(caseNumber, dto.name, dto.description);
  }

  @Post('sub/:parentFolderId')
  async createSubfolder(
    @Param('parentFolderId') parentFolderId: string,
    @Body() dto: CreateFolderDto
  ) {
    return this.folderService.createSubfolder(parentFolderId, dto.name, dto.description);
  }


  @Get('by-case/:caseNumber')
  async getFoldersByCase(@Param('caseNumber') caseNumber: string) {
    return this.folderService.getFoldersByCase(caseNumber);
  }
  @Post('documents')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/case-documents',
        filename: (req, file, cb) => {
          const randomName =  Date.now() + '-' + Math.round(Math.random() * 1e9);
          return cb(null, `${randomName}${extname(file.originalname)}`)
        },
      }),
    }),
  )
  async create(
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 1024 * 1024 * 10 }), 
          new FileTypeValidator({ fileType: /(pdf|docx|jpg|png|jpeg)$/ }),
        ],
      }),
    )
    file: Express.Multer.File,
    @Body() body: any,
  ) {
    const { caseNumber, folderId, description } = body
    return this.folderService.createCaseDocument({
      name: file.originalname,
      description,
      url: `/uploads/case-documents/${file.filename}`,
      type: file.mimetype,
      size: file.size,
      caseNumber,
      folderId,
   
    })
  }

  @Get('documents/by-case/:caseNumber')
  async getByCase(@Param('caseNumber') caseId: string) {
    return this.folderService.getCaseDocumentsByCase(caseId)
  }

  @Get('documents/:folderId')
  async getByFolder(@Param('folderId') folderId: string) {
    return this.folderService.getCaseDocumentsByFolder(folderId)
  }

@Delete('documents/:id')
async deleteDocument(@Param('id') id: string) {
  return this.folderService.deleteCaseDocument(id);
}

@Delete(':id')
async deleteFolder(@Param('id') id: string) {
  return this.folderService.deleteFolder(id);
}
@Post('procedure')
async createProcedure(@Body() body: any) {
  try {
    const {
      title,
      amount,
      date,
      description,
      duration,
      billable,
      urgent,
      maxDeadline,
      caseNumber,
      manageSettingId,
      assistantId,
      participantIds,
    } = body;

    if (!manageSettingId) {
      throw new BadRequestException('manageSettingId is required');
    }

    const procedure = await this.folderService.createProcedure({
      title,
      amount,
      date: new Date(date),
      description,
      duration,
      billable,
      urgent,
      maxDeadline,
      caseNumber,
      manageSettingId,
      assistantId,
      participantIds,
    });

    return procedure;
  } catch (error) {
    throw new BadRequestException(error.message || 'Failed to create procedure');
  }
}

@Get('procedure/:caseNumber')
async getProceduresByCase(@Param('caseNumber') caseNumber: string) {
  return this.folderService.getProceduresByCase(caseNumber);
}

}

