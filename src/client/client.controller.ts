import { Body,Put, Controller, Request, Post, Delete, Param, Query, Get, NotFoundException, Patch, BadRequestException, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { ClientService } from './client.service';
import { Roles } from 'src/auth/guard/roles';
import {  CreateClientRequestDto, CreateCompanyDto, UpdateClientProfileDto, UpdateRequestStatusDto } from './dto/client.dto';
import { ClientType } from '@prisma/client';
import { extname } from 'path';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
@Controller('clients')
export class ClientController {
  constructor(private readonly clientService: ClientService) {}

  @Post('requests')
  async sendRequest(@Body() createClientRequestDto: CreateClientRequestDto, @Request() req) {
    const { lawyerId, message } = createClientRequestDto;
    if (!req.user || !req.user.id) {
      throw new Error('User ID is required');
    }
    return await this.clientService.sendClientRequest({ lawyerId, userId: req.user.id, message });
  }
  
  @Get('requests/lawyer')
  async getRequestsForLawyer(@Request()req ) {
    return this.clientService.getLawyerRequests(req.user.id);
  }
  @Patch('requests/status')
  async updateStatus(@Body() dto: UpdateRequestStatusDto) {
    return this.clientService.updateRequestStatus(dto);
  }
  @Get('lawyer')
  async getAcceptedClients(@Request() req) {
    return this.clientService.getClientsForLawyer(req.user.id);
  }
  @Put('update-type')
  async updateClientType(
    @Request() req,  
    @Body('type') type: ClientType,  
  ) {
    const userId = req.user.id;  
    if (!type) {
      throw new BadRequestException('Le type de client est requis');
    }
    try {
      const updatedClient = await this.clientService.updateClientType(userId, type);
      return updatedClient;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw new NotFoundException(`Client non trouvé pour l'utilisateur ID ${userId}`);
      }
      throw new BadRequestException('Erreur lors de la mise à jour du type de client');
    }
  }

  @Post('create-company')
  async createCompany(
    @Request() req, 
    @Body() data: {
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
    },
  ) {
    const userId = req.user.id;  
    try {
      const company = await this.clientService.createCompany(userId, data);
      return company;
    } catch (error) {
      throw new BadRequestException(error.message || 'Erreur lors de la création de l\'entreprise');
    }
  }
  @Get('lawyer-profile')
  async getLawyerProfileForClient(@Request() req) {
    const userId = req.user.id; 
    try {
      const lawyerProfile = await this.clientService.getLawyerProfileForClient(userId);
      return lawyerProfile;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Erreur interne lors de la récupération du profil de l\'avocat');
    }
  }
  @Post('requestappt')
  async createAppointment(@Body() data: { lawyerId: string; availabilityId: string }, @Request() req) {
    const userId = req.user.id;
    if (!userId) {
      throw new NotFoundException('User ID is required');
    }
  
    try {
   
      console.log("Received data:", data);
      console.log("User ID:", userId);
  
      const appointment = await this.clientService.createRequestAppointment({
        userId,
        lawyerId: data.lawyerId,
        availabilityId: data.availabilityId,
      });
  
      return appointment;
    } catch (error) {
      console.error('Error in createAppointment:', error); 
      throw new BadRequestException('Erreur lors de la création de la demande de rendez-vous');
    }
  }
  @Get('profile')
  async getProfile( @Req() req) {
    const userId = req.user.id; 
    return this.clientService.getClientProfileByUserId(userId);
  }  @Put('profile')
  @UseInterceptors(FileInterceptor('image', {
    storage: diskStorage({
      destination: './uploads/profiles',
      filename: (req, file, callback) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        callback(null, `profile-${uniqueSuffix}${extname(file.originalname)}`);
      },
    }),
    fileFilter: (req, file, callback) => {
      const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedMimeTypes.includes(file.mimetype)) {
        return callback(new BadRequestException('Only .jpeg, .jpg, and .png files are allowed!'), false);
      }
      callback(null, true);
    },
  }))
  async updateProfile(
    @Req() req,
    @Body() updateData: UpdateClientProfileDto,
    @UploadedFile() image?: Express.Multer.File
  ) {
    const userId = req.user.id;
    return this.clientService.updateClientProfileByUserId(
      userId,
      {
        user: {
          firstname: updateData.firstname,
          lastname: updateData.lastname,
          email: updateData.email,
          phone: updateData.phone,
          password: updateData.password,
        },
        client: {
          cin: updateData.cin,
          dateOfBirth: updateData.dateOfBirth ? new Date(updateData.dateOfBirth) : undefined,
          address: updateData.address,
          profession: updateData.profession,
        },
      },
      image
    );
  }
  @Get('case')
  async getClientCases(@Req() req) {
    const userId = req.user.id; 

    return this.clientService.getClientCases(userId);
  }
}