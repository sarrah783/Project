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
@Module({
  imports: [AuthModule, UserModule, PrismaModule,ConfigModule.forRoot({isGlobal:true}), AdminModule, LawyerModule, ClientModule,ChatModule ], 
  controllers: [AppController],
  providers: [AppService],  
})
export class AppModule {}
