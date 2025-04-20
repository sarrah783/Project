import { Body, Controller, Request, Post, Delete, Param, Query, Get, NotFoundException, Patch } from '@nestjs/common';
import { ClientService } from './client.service';
import { Roles } from 'src/auth/guard/roles';
import {  CreateClientRequestDto, UpdateRequestStatusDto } from './dto/client.dto';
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
}
