import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { StatusClient } from '@prisma/client';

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
