import { Role,  } from '@prisma/client';
import { IsNotEmpty, IsString, IsEmail, Length, IsOptional, IsArray, IsUrl, IsPhoneNumber, MinLength, ValidateNested, IsEnum, IsDateString } from 'class-validator';

export class AuthDto {
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  @Length(3, 20, { message: 'Password has to be between 3 and 20 characters.' })
  password: string;

  @IsNotEmpty()
  @IsString()
  firstname: string;

  @IsNotEmpty()
  @IsString()
  lastname: string;

  @IsNotEmpty()
  @IsString() 
  phone: string;


  @IsOptional()
  @IsString()
  image?: string;
  role: Role;
  @IsOptional()
  @IsString()
  @Length(8, 20, { message: 'CIN must be 8-20 characters' })
  cin?: string;

  @IsOptional()
  @IsDateString()
  dateOfBirth?: Date | string;

  @IsOptional()
  @IsString()
  @Length(5, 100, { message: 'Address must be 5-100 characters' })
  address?: string;

  @IsOptional()
  @IsString()
  @Length(2, 50, { message: 'Profession must be 2-50 characters' })
  profession?: string;

}
export class UploadedDocument {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  url: string;

  @IsNotEmpty()
  @IsString()
  type: string;

  @IsNotEmpty()
  size: number;
}

export class LawyerAuthDto extends AuthDto {
  @IsNotEmpty()
  @IsString()
  licenseNumber: string;
  @IsOptional()
  @IsString()
  description: string;

  @IsOptional()
  @IsArray()
  documents: UploadedDocument[];

  @IsOptional()
  @IsUrl()
  website?: string;

  @IsNotEmpty()
  @IsString()
  category: string;
}
export class UpdateUserDto {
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
  @MinLength(8)
  password?: string;
}


