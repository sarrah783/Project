import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { AuthDto } from './dto/auth.dto';
import { hash } from 'argon2';

@Injectable()
export class UserService {
    constructor(private readonly prisma:PrismaService){}
   async create(dto:AuthDto){
       const{password,...user}=dto;
       const hashpass=await hash(password);
       return await this.prisma.user.create({
        data:{
            password: hashpass,
            ...user,
        },
       });
    }
    async finduser(email:string){
       return this.prisma.user.findUnique({
            where:{
                email,
            }
        })
    }
    async findone(userId:string){
        return await this.prisma.user.findUnique({
             where:{
                 id:userId,
             }
         })
     }
}
