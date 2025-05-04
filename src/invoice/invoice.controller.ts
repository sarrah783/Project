import { Body,Post, Controller, Get, Param } from '@nestjs/common';
import { InvoiceService } from './invoice.service';
import { CreateInvoiceDto } from './invoice.dto';

@Controller('invoice')
export class InvoiceController {
  constructor(private readonly invoiceService: InvoiceService) {}
  @Post()
create(@Body() dto: CreateInvoiceDto) {
  return this.invoiceService.createInvoice(dto);
}
@Get(':numbercase')
async getByCaseNumber(@Param('numbercase') numbercase: string) {
  return this.invoiceService.getFacturesByCaseNumber(numbercase);
}
}

