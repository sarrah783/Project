import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UserService } from 'src/user/user.service';
import { PrismaModule } from 'src/prisma/prisma.module';
import { LocalStrategy } from './strategies/local.strategy';
import { JwtModule } from '@nestjs/jwt';
import jwtConfig from './config/jwt.config';
import { ConfigModule } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy';
import refreshConfig from './config/refresh.config';
import { RefreshStrategy } from './strategies/refresh.strategy';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guard/jwt-auth/jwt-auth.guard';
import { RolesGuard } from './guard/roles/roles.guard';
import { MailService } from 'src/user/mail.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService,
    UserService,
    MailService,
    LocalStrategy,
    JwtStrategy,
    RefreshStrategy,
    {provide:APP_GUARD,useClass:JwtAuthGuard,},//replace all the @UseGuards(jwtguard)
    {provide:APP_GUARD,useClass:RolesGuard,}],//replace all the @UseGuards(rolesguard)
  imports: [PrismaModule, JwtModule.registerAsync(jwtConfig.asProvider()),
    ConfigModule.forFeature(jwtConfig),
    ConfigModule.forFeature(refreshConfig),] 
})
export class AuthModule {}
