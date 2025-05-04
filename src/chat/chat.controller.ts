import { Controller, Request, Get,Patch, Param, Body, UseGuards, NotFoundException, Delete, Put, Req, ForbiddenException, Post, UseInterceptors, BadRequestException, UploadedFile, UnauthorizedException } from '@nestjs/common';
import { ChatService } from "./chat.service";
import { PrismaService } from "src/prisma/prisma.service";
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly prisma: PrismaService
  ) {}
  @Get('rooms')
  async getChatrooms(@Request() req) {
    return this.chatService.getChatroomsForUser(req.user.id);
  }
  @Post()
  async createChatroom(@Body() body: { lawyerId: string; clientId: string }) {
    return this.chatService.createChatroom( body.lawyerId,body.clientId);
  }
  @Post('upload')
  @UseInterceptors(FileInterceptor('file', {
    storage: diskStorage({
      destination: './uploads/files',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const filename = `file-${uniqueSuffix}${extname(file.originalname)}`;
        callback(null, filename);
      },
    }),
    fileFilter: (req, file, callback) => {
      const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'text/plain',
        'application/zip',
        'image/jpeg',
        'image/png'
      ];

      if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(new BadRequestException('Only specific file types are allowed!'), false);
      }

      callback(null, true);
    },
  }))
  async uploadFile(@UploadedFile() file: Express.Multer.File, @Request() req) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Retourner le chemin ou URL d'accès au fichier
    return {
      path: `/uploads/files/${file.filename}`,
      originalName: file.originalname,
      mimetype: file.mimetype,
      size: file.size,
    };
  }

}