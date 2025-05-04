import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreateInvoiceDto } from './invoice.dto';

@Injectable()
export class InvoiceService {
    constructor(private readonly prisma: PrismaService) {}
    async createInvoice(dto: CreateInvoiceDto) {
        const procedures = await this.prisma.procedure.findMany({
          where: {
            id: { in: dto.procedureIds },
          },
        });
      
        if (procedures.length !== dto.procedureIds.length) {
          throw new NotFoundException('Some procedures not found');
        }
      
        // Vérifie si l'une de ces procédures a déjà une facture
        const existingInvoices = await this.prisma.invoice.findMany({
          where: {
            procedures: {
              some: {
                id: { in: dto.procedureIds },
              },
            },
          },
        });
      
        if (existingInvoices.length > 0) {
          throw new BadRequestException('One or more procedures already have an invoice');
        }
      
        const amountInclTax = dto.amountExclTax + (dto.amountExclTax * dto.vatRate) / 100;
      
        const invoice = await this.prisma.invoice.create({
          data: {
            invoiceNumber: dto.invoiceNumber,
            amountExclTax: dto.amountExclTax,
            vatRate: dto.vatRate,
            amountInclTax,
            status: dto.status,
            paymentMethod: dto.paymentMethod,
            procedures: {
              connect: dto.procedureIds.map(id => ({ id })),
            },
          },
          include: {
            procedures: true,
          },
        });
      
        return invoice;
      }
      async getFacturesByCaseNumber(caseNumber: string) {
        return this.prisma.invoice.findMany({
            where: {
                procedures: {
                    some: {
                        case: {
                            numbercase: caseNumber
                        }
                    }
                }
            },
            include: {
                procedures: {
                    select: {
                        id: true,
                       title:true,
                        description: true,
                        amount: true
                    }
                }
            }
        });
    }
               
}
