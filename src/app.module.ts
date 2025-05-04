import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UserModule } from './user/user.module';
import { PrismaModule } from './prisma/prisma.module';  
import { ConfigModule } from '@nestjs/config';
import { AdminModule } from './admin/admin.module';
import { LawyerModule } from './lawyer/lawyer.module';
import { ClientModule } from './client/client.module';
import { ChatModule } from './chat/chat.module';
import { FolderModule } from './folder/folder.module';
import { InvoiceModule } from './invoice/invoice.module';
import { FeeModule } from './fee/fee.module';
import { NotificationsModule } from './notification/notif.module';
@Module({
  imports: [AuthModule, UserModule, PrismaModule,ConfigModule.forRoot({isGlobal:true}), AdminModule, LawyerModule, ClientModule,ChatModule, FolderModule, InvoiceModule, FeeModule,NotificationsModule], 
  controllers: [AppController],
  providers: [AppService],  
})
export class AppModule {}
