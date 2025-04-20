import { Controller, Request, Get,Patch, Param, Body, UseGuards, NotFoundException, Delete, Put, Req, ForbiddenException, Post } from '@nestjs/common';
import { UserService } from './user.service';
import { Public } from '../auth/guard/public';
import { Roles } from 'src/auth/guard/roles';
import { MailService } from './mail.service';
import {  UpdateUserDto } from './dto/auth.dto';


@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService,private readonly mailService: MailService) { }
 
  @Public()
  @Get('lawyer')
  getlawyer(){
    return this.userService.getLawyers();
  }
  @Public()
  @Get('client')
  getclient(){
    return this.userService.getclients();
  }
  @Public()
  @Get('admin')
  getadmin(){
    return this.userService.getAdmins();
  }
  @Roles('ADMIN')
  @Patch('lawyer/:id/status')
  async updateLawyerStatus(
    @Param('id') id: string,
    @Body('status') status: 'PENDING' | 'ACCEPTED' | 'REFUSED',
    @Request() req
  ) {
    console.log("Request User:", req.user); 
    const updatedLawyer = await this.userService.updateLawyerStatus(id, status);
  const lawyer = await this.userService.findone(id);
  if (!lawyer || !lawyer.email) {
    throw new Error('Lawyer email not found');
  }
  await this.mailService.sendLawyerStatusUpdateEmail(lawyer.email, status);

  return { message: `Lawyer status updated to ${status}` };
 
}

@Put(':id')
async updateUser(
    @Param('id') id: string,
    @Body() data: UpdateUserDto
) {
    try {
        const updatedUser = await this.userService.updateUser(id, data);
        return {
            message: 'User updated successfully',
            user: updatedUser,
        };
    } catch (error) {
        throw new NotFoundException(error.message || 'User not found');
    }
}




@Roles('ADMIN')
@Delete('delete/:id')
async deleteUser(@Param('id') id: string) {
  const user = await this.userService.findone(id);
  if (!user) {
    throw new NotFoundException('User not found');
  }

  await this.userService.deleteUser(id); 

  return { message: `User with ID ${id} deleted successfully` };
}



@Get(':clientId/:lawyerId')
async getChatroom(
    @Param('clientId') clientId: string,
    @Param('lawyerId') lawyerId: string,
) {
    return this.userService.getChatroom(clientId, lawyerId);
}

// Endpoint pour créer une nouvelle chatroom
@Post(':clientId/:lawyerId')
async createChatroom(
    @Param('clientId') clientId: string,
    @Param('lawyerId') lawyerId: string,
) {
    return this.userService.createChatroom(clientId, lawyerId);
}

}

