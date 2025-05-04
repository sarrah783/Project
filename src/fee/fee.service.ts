import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class FeeService {
    constructor(private prisma: PrismaService) {}
    async createTabSetting(name: string) {
        try {
          return await this.prisma.tabSetting.create({
            data: { name },
          });
        } catch (error) {
          throw new Error(`Failed to create tab setting: ${error.message}`);
        }
      }
    
      async createManageSetting(name: string, tabSettingId: string) {
        try {
          return await this.prisma.manageSetting.create({
            data: {
              name,
              tabSetting: { connect: { id: tabSettingId } },
            },
          });
        } catch (error) {
          throw new Error(`Failed to create manage setting: ${error.message}`);
        }
      }
    
      async createHonoraire(
        manageSettingId: string,
        data: { min?: number; flatRate?: number; hour?: number }
      ) {
        try {
          return await this.prisma.fees.create({
            data: {
              min: data.min,
              flatRate: data.flatRate,
              hour: data.hour,
              manageSetting: {
                connect: { id: manageSettingId },
              },
            },
            include: {
              manageSetting: {
                include: {
                  tabSetting: true,
                },
              },
            },
          });
        } catch (error) {
          throw new Error(`Failed to create honoraire: ${error.message}`);
        }
      }
      
    
      async getTabSettings() {
        try {
          return await this.prisma.tabSetting.findMany({
            include: { manageSettings: true },
          });
        } catch (error) {
          throw new Error(`Failed to fetch tab settings: ${error.message}`);
        }
      }
    
      async getManageSettings() {
        try {
          return await this.prisma.manageSetting.findMany({
            include: {
              tabSetting: true,
              fees: true,
            },
          });
        } catch (error) {
          throw new Error(`Failed to fetch manage settings: ${error.message}`);
        }
      }
    
      async getHonoraires() {
        try {
          return await this.prisma.fees.findMany({
            include: {
              manageSetting: {
                include: {
                  tabSetting: true,
                },
              },
            },
          });
        } catch (error) {
          throw new Error(`Failed to fetch honoraires: ${error.message}`);
        }
      }
      async updateTabSetting(id: string, name: string) {
        try {
          return await this.prisma.tabSetting.update({
            where: { id },
            data: { name },
          });
        } catch (error) {
          throw new Error(`Failed to update tab setting: ${error.message}`);
        }
      }
      
      async updateManageSetting(id: string, name: string, tabSettingId: string) {
        try {
          return await this.prisma.manageSetting.update({
            where: { id },
            data: {
              name,
              tabSetting: { connect: { id: tabSettingId } },
            },
          });
        } catch (error) {
          throw new Error(`Failed to update manage setting: ${error.message}`);
        }
      }
      
      async updateFees(id: string, data: { min?: number; flatRate?: number; hour?: number }) {
        try {
          return await this.prisma.fees.update({
            where: { id },
            data: {
              min: data.min,
              flatRate: data.flatRate,
              hour: data.hour,
            },
            include: {
              manageSetting: {
                include: {
                  tabSetting: true,
                },
              },
            },
          });
        } catch (error) {
          throw new Error(`Failed to update fees: ${error.message}`);
        }
      }
      async deleteTabSetting(id: string) {
        try {
          return await this.prisma.tabSetting.delete({
            where: { id },
          });
        } catch (error) {
          throw new Error(`Failed to delete tab setting: ${error.message}`);
        }
      }
      
      async deleteManageSetting(id: string) {
        try {
          return await this.prisma.manageSetting.delete({
            where: { id },
          });
        } catch (error) {
          throw new Error(`Failed to delete manage setting: ${error.message}`);
        }
      }
      
      async deleteFees(id: string) {
        try {
          return await this.prisma.fees.delete({
            where: { id },
          });
        } catch (error) {
          throw new Error(`Failed to delete fees: ${error.message}`);
        }
      }   
      async getContractByNumbercase(numbercase: string) {
        const contractData = await this.prisma.case.findUnique({
          where: {
            numbercase,
          },
          select: {
            title: true,
            numbercase: true,
            type: true,
            client: {
              select: {
                user: {
                  select: {
                    firstname: true,
                    lastname: true,
                    phone: true,
                  },
                },
                address: true,
                profession: true,
                cin: true,
              },
            },
            lawyer: {
              select: {
                user: {
                  select: {
                    firstname: true,
                    lastname: true,
                  },
                },
                office: {
                  select: {
                    name: true,
                    image: true,
                    address: {
                      select: {
                        street: true,
                        city: true,
                        postalCode: true,
                        country: true,
                      },
                    },
                  },
                },
              },
            },
            procedures: {
              select: {
                title: true,
                amount: true,
                description: true,
                date: true,
              },
            },
          },
        });
      
        if (!contractData) {
          throw new Error('Contract not found');
        }
          // 🔽 conversion image URL en base64
    const imageBase64 = contractData.lawyer?.office?.image
    ? await this.convertImageToBase64(`http://localhost:4000/uploads/offices/${contractData.lawyer.office.image}`)
    : null;
        return {
          title: contractData.title,
          numbercase: contractData.numbercase,
          type: contractData.type,
          client: {
            name: `${contractData.client?.user?.firstname ?? ''} ${contractData.client?.user?.lastname ?? ''}`.trim(),
            phone: contractData.client?.user?.phone,
            address: contractData.client?.address,
            profession: contractData.client?.profession,
            cin: contractData.client?.cin,
          },
          lawyer: {
            name: `${contractData.lawyer?.user?.firstname ?? ''} ${contractData.lawyer?.user?.lastname ?? ''}`.trim(),
            office: {
              name: contractData.lawyer?.office?.name,
              address: contractData.lawyer?.office?.address ? `${contractData.lawyer?.office?.address.street ?? ''}, ${contractData.lawyer?.office?.address.city ?? ''}, ${contractData.lawyer?.office?.address.postalCode ?? ''}, ${contractData.lawyer?.office?.address.country ?? ''}` : '',
              image: imageBase64,
            },
          },
          procedures: contractData.procedures.map((procedure) => ({
            title: procedure.title,
            amount: procedure.amount,
            description: procedure.description,
            date: procedure.date,
          })),
        };
      }   
      private async convertImageToBase64(url: string): Promise<string> {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Erreur lors du chargement de l’image : ${url}`);
        const buffer = await res.arrayBuffer();
        const base64 = Buffer.from(buffer).toString('base64');
    
        const contentType = res.headers.get('content-type') || 'image/jpeg'; // par défaut
        return `data:${contentType};base64,${base64}`;
      }   
    }
    