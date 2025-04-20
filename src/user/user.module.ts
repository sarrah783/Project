import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { PrismaService } from 'src/prisma/prisma.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { AuthModule } from 'src/auth/auth.module';
import { MailService } from './mail.service';


@Module({
  controllers: [UserController],
  providers: [UserService,MailService],
  imports: [PrismaModule,AuthModule],
})
export class UserModule {}
