import { CaseType } from '@prisma/client';
import { IsOptional, IsString, IsEmail, IsUrl, IsNotEmpty, IsPhoneNumber, MinLength, IsDateString, IsEnum, IsArray } from 'class-validator';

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
}export class CreateClientByLawyerDto {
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
}export class CreateCaseDto {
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