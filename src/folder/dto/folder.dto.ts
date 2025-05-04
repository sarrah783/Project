import { IsBoolean, IsDateString, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateFolderDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;
}
export class CreateProcedureDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsNumber()
  amount: number;

  @IsDateString()
  date: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsNumber()
  duration?: number;

  @IsBoolean()
  billable: boolean;

  @IsBoolean()
  urgent: boolean;

  @IsOptional()
  @IsNumber()
  maxDeadline?: number;

  @IsString()
  @IsNotEmpty()
  caseNumber: string;

 
  @IsNotEmpty()
  manageSettingId: string;

  @IsOptional()

  assistantId?: string;

  @IsOptional()

  participantIds?: string[];
}