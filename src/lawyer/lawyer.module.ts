import { Module } from '@nestjs/common';
import { LawyerService } from './lawyer.service';
import { LawyerController } from './lawyer.controller';
import { UserService } from 'src/user/user.service';
import { MailService } from 'src/user/mail.service';
@Module({
  controllers: [LawyerController],
  providers: [LawyerService,UserService,MailService],
  
})
export class LawyerModule {}
