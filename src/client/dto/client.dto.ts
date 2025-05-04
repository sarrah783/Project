import { IsBoolean, IsDateString, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ClientType, StatusClient } from '@prisma/client';

export class CreateClientRequestDto {
  @IsString()
  @IsNotEmpty()
  lawyerId: string;

  @IsString()
  @IsNotEmpty()
  userId: string;

  @IsString()
  @IsNotEmpty()
  message: string;
}

export class UpdateRequestStatusDto {
  @IsString()
  @IsNotEmpty()
  requestId: string;

  @IsEnum(StatusClient)
  status: StatusClient;
}


export class CreateCompanyDto {
  @IsString()
  legalName: string;

  @IsString()
  tradeName: string;

  @IsString()
  tradeRegistryNumber: string;

  @IsString()
  shareCapital: string;

  @IsString()
  taxIdentification: string;

  @IsString()
  mainActivity: string;

  @IsString()
  commerceRegister: string;

  @IsString()
  taxOfficeCity: string;

  @IsBoolean()
  isNonResident: boolean;

  @IsString()
  legalFormText: string;
}
export class UpdateClientProfileDto {
  @IsString()
  firstname: string;

  @IsString()
  lastname: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phone?: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  cin?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: Date | string;

  @IsString()
  @IsOptional()
  address?: string;

  @IsString()
  @IsOptional()
  profession?: string;
}