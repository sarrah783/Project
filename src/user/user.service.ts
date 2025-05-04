import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthDto, LawyerAuthDto, UpdateUserDto } from './dto/auth.dto';
import { hash, verify } from 'argon2';
import { Chatroom, Message, Prisma, User } from '@prisma/client';

@Injectable()
export class UserService {
    constructor(private readonly prisma: PrismaService) {}
    async create(dto: AuthDto) {
      const { password, cin, dateOfBirth, address, profession, ...userData } = dto;
      const hashpass = await hash(password);
      const newUser = await this.prisma.user.create({

          data: {
              password: hashpass,
              ...userData,
              role: 'CLIENT',
              client: {
                  create: {
                      cin,
                      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
                      address,
                      profession,
                      type: 'INDIVIDUAL',
        
                  }
              }
          },
          include: {
              client: true 
          }
      }); return newUser}

    async createlawyer(dto: LawyerAuthDto,files: Express.Multer.File[]) {
        const { password, licenseNumber,  description, category, website, ...userData } = dto;
      const hashpass = await hash(password);
      const existingLawyer = await this.prisma.lawyer.findUnique({
        where: { licenseNumber },
    });
    if (existingLawyer) {
      throw new ConflictException('License number already in use');
  }
      return await this.prisma.user.create({
          data: {
              password: hashpass,
              ...userData,
              role: 'LAWYER',
              lawyer: {
                create: {
                  status: "PENDING",
                  description: dto.description,
                  licenseNumber: dto.licenseNumber || "",
                  categoryId: dto.category,
                  website: dto.website || "", 
                  documents: {
                    createMany: {
                      data: files.map((file) => ({
                        name: file.originalname,
                        url: `/uploads/${file.filename}`,
                        type: file.mimetype,
                        size: file.size,
                      })),
                    },
                  },
                },
              },
            },
            include: {
              lawyer: true,
            },
          });
  }
async finduser(email: string) {
  return await this.prisma.user.findUnique({
    where: { email },
    include: {
      lawyer: true,
      client: true
    }
  });
}
async findone(userId: string) {
  return await this.prisma.user.findUnique({
    where: { id: userId },
    include: {
      lawyer: true,
      client: true
    }
  });
}
    async updateUser(id: string, data: UpdateUserDto): Promise<User> {
        const user = await this.findone(id);
        if (!user) {
            throw new NotFoundException('User not found');
        }
        if (data.password) {
            data.password = await hash(data.password);
        }

        return this.prisma.user.update({
            where: { id },
            data,
        });
    }

    async deleteUser(userId: string) {
        const user = await this.findone(userId);

        if (!user) {
            throw new Error("User not found");
        }

        return await this.prisma.user.delete({
            where: { id: userId },
        });
    }
    async getLawyers() {
        const lawyers = await this.prisma.user.findMany({
          where: {
            lawyer: { 
              isNot: null
            }
          },
          include: {
            lawyer: {
              include: {
                documents: true,
              },
            },
          },
        });
      
        return lawyers.map((user) => ({
          id: user.id,
          firstname: user.firstname,
          lastname: user.lastname,
          email: user.email,
          documents: user.lawyer?.documents.map(doc => doc.url) || [],
          website: user.lawyer?.website || "N/A",
          licensecode: user.lawyer?.licenseNumber || "N/A",
          status: user.lawyer?.status || "N/A",
        }));
      }
    async getclients() {
        return await this.prisma.user.findMany({
            where: {
                client: { 
                    isNot: null
                }
            },
            include: {
                client: true
            }
        });
    }

    async getAdmins() {
        return await this.prisma.user.findMany({
            where: {
                role: 'ADMIN'
            }
        });
    }

    async updateLawyerStatus(userId: string, status: 'PENDING' | 'ACCEPTED' | 'REFUSED') {
     
        const user = await this.prisma.user.findUnique({
            where: { id: userId },
            include: { lawyer: true }
        });

        if (!user || !user.lawyer) {
            throw new NotFoundException('Lawyer not found');
        }

        return await this.prisma.lawyer.update({
            where: { id: user.lawyer.id },
            data: { status },
        });
    }

   
    
    async getChatroom(clientId: string, lawyerId: string): Promise<Chatroom> {
      const chatroomId = `${clientId}-${lawyerId}`; 
  
      const chatroom = await this.prisma.chatroom.findUnique({
          where: { id: chatroomId },
          include: {
              client: true,
              lawyer: true,
              messages: true,
          },
      });
  
      if (!chatroom) {
          throw new NotFoundException('Chatroom not found');
      }
  
      return chatroom;
  }
  
  async createChatroom(clientId: string, lawyerId: string): Promise<Chatroom> {
      const chatroomId = `${clientId}-${lawyerId}`;  
  
 
      const existingChatroom = await this.prisma.chatroom.findUnique({
          where: { id: chatroomId },
      });
  
      if (existingChatroom) {
          throw new ForbiddenException('Chatroom already exists');
      }
  
      const newChatroom = await this.prisma.chatroom.create({
          data: {
              id: chatroomId,
              clientId: clientId,
              lawyerId: lawyerId,
          },
      });
  
      return newChatroom;
  }
 
}