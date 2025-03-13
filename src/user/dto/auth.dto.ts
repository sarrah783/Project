import { Role } from '@prisma/client';
import { IsNotEmpty, IsString, IsEmail, Length, IsOptional, IsEnum } from 'class-validator';
export class AuthDto {
  @IsNotEmpty()
  @IsString()
  @IsEmail()
  public email: string;

  @IsNotEmpty()
  @IsString()
  @Length(3, 20, { message: 'Password has to be between 3 and 20 characters.' })
  public password: string;

  @IsOptional() 
  @IsEnum(Role, { message: 'Role must be ClIENT LAWYER, or ADMIN' })
  public role?: Role;

  @IsNotEmpty()
  @IsString()
  public firstName: string;

  @IsNotEmpty()
  @IsString()
  public lastName: string;

  @IsNotEmpty()
  public phone: string;

  @IsString()
  @IsOptional()
  image?: string;
}
