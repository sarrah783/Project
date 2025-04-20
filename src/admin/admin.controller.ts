import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { AdminService } from './admin.service';
import { Public } from 'src/auth/guard/public';
import { ParticipantsType, Prisma } from '@prisma/client';

@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}
  @Public()
  @Post('category')
  async createCategory(@Body() body: { name: string }) {
    return this.adminService.createCategory(body);
  }
  @Public()
  @Get('category')
  async getallcategory() {
    return this.adminService.getAllCategories();
  }
  @Public()
  @Put('category/:id')
  async updateCategory(@Param('id') id: string, @Body() body: { name: string }) {
    return this.adminService.updateCategory(id, body);
  }

  @Public()
  @Delete('category/:id')
  async deleteCategory(@Param('id') id: string) {
    return this.adminService.deleteCategory(id);
  }
  @Post('tribunals')
  async createTribunal(@Body() data: Prisma.TribunalCreateInput) {
    return this.adminService.createTribunal(data);
  }

  @Get('tribunals')
  async getAllTribunals() {
    return this.adminService.getAllTribunals();
  }

  @Get('tribunals/:id')
  async getTribunal(@Param('id') id: string) {
    return this.adminService.getTribunal(id);
  }

  @Put('tribunals/:id')
  async updateTribunal(
    @Param('id') id: string,
    @Body() data: Prisma.TribunalUpdateInput,
  ) {
    return this.adminService.updateTribunal(id, data);
  }

  @Delete('tribunals/:id')
  async deleteTribunal(@Param('id') id: string) {
    return this.adminService.deleteTribunal(id);
  }

  @Post('courtrooms')
  async createCourtroom(
    @Body()
    body: {
      name: string;
      number: string;
      tribunalId: string;
      capacity?: number;
      features?: string[];
    },
  ) {
    return this.adminService.createCourtroom(body);
  }

  @Get('courtrooms/:id')
  async getCourtroom(@Param('id') id: string) {
    return this.adminService.getCourtroom(id);
  }

  @Put('courtrooms/:id')
  async updateCourtroom(
    @Param('id') id: string,
    @Body() body: Prisma.CourtroomUpdateInput,
  ) {
    return this.adminService.updateCourtroom(id, body);
  }

  @Delete('courtrooms/:id')
  async deleteCourtroom(@Param('id') id: string) {
    return this.adminService.deleteCourtroom(id);
  }

  @Get('tribunals/:tribunalId/courtrooms')
  async getCourtroomsByTribunal(@Param('tribunalId') tribunalId: string) {
    return this.adminService.getCourtroomsByTribunal(tribunalId);
  }
  @Get('courtrooms')
  async getAllCourtrooms() {
    return this.adminService.getAllCourtrooms();
  }
  @Post('participants')
  async createParticipant(
    @Body()
    body: {
      type: ParticipantsType;
      name: string;
      role?: string;
      contact?: string;
      caseId?: string;
    }
  ) {
    return this.adminService.createParticipant(body);
  }

  @Get('participants/:id')
  async getParticipant(@Param('id') id: string) {
    return this.adminService.getParticipant(id);
  }

  @Get('case/:caseId/participants')
  async getParticipantsByCase(@Param('caseId') caseId: string) {
    return this.adminService.getParticipantsByCase(caseId);
  }

  @Get('participants')
  async getAllParticipants() {
    return this.adminService.getAllParticipants();
  }

  @Put('participants/:id')
  async updateParticipant(
    @Param('id') id: string,
    @Body()
    body: {
      type?: ParticipantsType;
      name?: string;
      role?: string;
      contact?: string;
      caseId?: string;
    }
  ) {
    return this.adminService.updateParticipant(id, body);
  }

  @Delete('participants/:id')
  async deleteParticipant(@Param('id') id: string) {
    return this.adminService.deleteParticipant(id);
  }
  @Post('legal-matters')
  async createLegalMatter(
    @Body()
    body: {
      name: string;
      courtroomIds?: string[];  
    }
  ) {
    return this.adminService.createLegalMatter(body);
  }

  @Get('legal-matters')
  async getAllLegalMatters() {
    return this.adminService.getAllLegalMatters();
  }

  @Delete('legalmatter/:id') 
  async deleteLegalMatter(@Param('id') id: string) {
  
    return this.adminService.deleteLegalMatter(id);
  }
}