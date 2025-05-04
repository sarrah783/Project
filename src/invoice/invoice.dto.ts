import { IsString, IsNumber, IsOptional, IsUUID } from 'class-validator';

export class CreateInvoiceDto {
  @IsUUID()
  procedureIds: string[];

  @IsString()
  invoiceNumber: string;

  @IsNumber()
  amountExclTax: number;

  @IsNumber()
  vatRate: number;

  @IsString()
  status: string;

  @IsString()
  paymentMethod: string;
}
