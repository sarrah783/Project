import { CaseType } from '@prisma/client';
import { IsOptional, IsString, IsEmail, IsUrl, IsNotEmpty, IsPhoneNumber, MinLength, IsDateString, IsEnum, IsArray, IsBoolean, ValidateNested, IsDefined, IsInt, IsNumber } from 'class-validator';

export class UpdateLawyerProfileDto {
  @IsOptional()
  @IsString()
  firstname?: string;

  @IsOptional()
  @IsString()
  lastname?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsOptional()
  @IsUrl()
  image?: string;


  @IsOptional()
  @IsString()
  description?: string;



  @IsOptional()
  @IsUrl()
  website?: string;

  @IsOptional()
  @IsString()
  licenseNumber?: string;

  @IsOptional()
  @IsString()
  categoryId?: string;
  @IsOptional()
  @IsString()
 experience?: string;
}
export class CreateAssistantDto {
  @IsNotEmpty()
  @IsString()
  firstname: string;

  @IsNotEmpty()
  @IsString()
  lastname: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsPhoneNumber()
  phone: string;

  @IsNotEmpty()
  @MinLength(8)
  password: string;

  @IsOptional()
  @IsString()
  lawyerId?: string;

  @IsOptional()
  isActive?: boolean = true;
}
export class UpdateAssistantDto {
  @IsOptional()
  @IsString()
  firstname?: string;

  @IsOptional()
  @IsString()
  lastname?: string;

  @IsOptional()
  @IsEmail()
  email?: string;

  @IsOptional()
  @IsPhoneNumber()
  phone?: string;

  @IsOptional()
  @IsString()
  lawyerId?: string | null;

  @IsOptional()
  isActive?: boolean;
}enum ClientType {
  INDIVIDUAL = 'INDIVIDUAL',
  COMPANY = 'COMPANY',
}

class CreateCompanyDto {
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

export class CreateClientByLawyerDto {
  @IsString()
  firstname: string;

  @IsString()
  lastname: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phone?: string;

  @IsString()
  password: string;

  @IsString()
  cin: string;

  @IsDateString()
  dateOfBirth: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsString()
  profession?: string;

  @IsEnum(ClientType)
  type: ClientType;

  @IsOptional()
  @ValidateNested()
  company?: CreateCompanyDto;
}
export class CreateCaseDto {
  @IsString()
  numbercase
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty()
  @IsString()
  legalMatterId: string;

  @IsEnum(CaseType)
  type: CaseType;

  @IsOptional()
  @IsString()
  intervention?: string;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsNotEmpty()
  @IsString()
  clientId: string;

  @IsNotEmpty()
  @IsString()
  lawyerId: string;

  @IsOptional()
  @IsString()
  lawyeradvId?: string;

  @IsOptional()
  @IsString()
  lawyeradv?: string;

  @IsOptional()
  @IsString()
  clientadvId?: string;

  @IsOptional()
  @IsString()
  clientadv?: string;


}

class AddressDto {
  @IsOptional()
  @IsString()
  street?: string;

  @IsOptional()
  @IsString()
  city?: string;

  @IsOptional()
  @IsString()
  postalCode?: string;

  @IsOptional()
  @IsString()
  country?: string;
}
export class CreateOfficeDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  taxNumber: string;

  @IsOptional()
  @IsString()
  fax?: string;

  @IsNotEmpty()
  @IsEmail()
  mail: string;

  @IsNotEmpty()
  @IsPhoneNumber()
  tel: string;

  @IsNotEmpty()
  @IsString()
  bank: string;

  @IsNotEmpty()
  @IsString()
  rib: string;

  @IsNotEmpty()
  @IsString()
  agency: string;

  @IsOptional()
  @IsString()
  image?: string;

  @IsDefined()
  @ValidateNested()

  address: AddressDto;
}
export class CreateAvailabilityDto {
  @IsString()
  @IsNotEmpty()
  date: string;
  @IsString()
  type: string;
  @IsString()
  @IsNotEmpty()
  startTime: string;
  @IsInt()
  @IsNotEmpty()
  duration: number;
}
export class CreateAppointmentDto {


  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsString()
  @IsNotEmpty()
  Date: string; // Consider using Date type if you want automatic validation

  @IsString()
  @IsNotEmpty()
  startTime: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsNotEmpty()
  appointmentType: string;

  @IsString()
  @IsOptional()
  caseId?: string;

  @IsNumber()
  @IsOptional()
  duration?: number;

  @IsBoolean()
  @IsOptional()
  visibleToClient?: boolean;
}
