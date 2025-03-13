import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { verify } from 'argon2';
import { AuthDto } from 'src/user/dto/auth.dto';
import { UserService } from 'src/user/user.service';
import { AuthJwtPayload } from './authpayload';
import { JwtService } from '@nestjs/jwt';
import refreshConfig from './config/refresh.config';
import { ConfigType } from '@nestjs/config';
import { Role } from '@prisma/client';

@Injectable()
export class AuthService {
    constructor(private readonly userService:UserService,private readonly jwtService:JwtService,
        @Inject(refreshConfig.KEY) private refreshtoken:ConfigType<typeof refreshConfig>,
    ){}
    
    async signup(dto: AuthDto) { 
        const user = await this.userService.finduser(dto.email);  
        if (user) {
            throw new ConflictException('user already exists!');
        }
        return this.userService.create(dto);
    }
    async validateLocalUser(email: string, password: string) {
        const user = await this.userService.finduser(email);
        if (!user) throw new UnauthorizedException('User not found!');
        
        const isPasswordMatched = verify(user.password, password);
        if (!isPasswordMatched)
          throw new UnauthorizedException('Invalid Credentials!');
        
        return { id: user.id,email: user.email,role:user.role};  
      
      
    }
async login(userId:string,role: Role,email?:string){
    const {accessToken,refreshToken}=await this.generateToken(userId);
    return{
        id:userId,
        email:email,
        role,
        accessToken,
        refreshToken
    }
}
async generateToken(userId:string){

    const payload:AuthJwtPayload={sub:userId};
    const [accessToken,refreshToken]=await Promise.all([
        this.jwtService.signAsync(payload),
    this.jwtService.signAsync(payload,this.refreshtoken)]
    );
    return{
        accessToken,
        refreshToken
    }
}
async validateJwtUser(userId:string){
    const user=await this.userService.findone(userId);
    if(!user)throw new UnauthorizedException("user not found!");
    const currentuser={id:user.id};
    return currentuser;
}
async validateRefresh(userId:string){
    const user=await this.userService.findone(userId);
    if(!user)throw new UnauthorizedException("user not found!");
    const currentuser={id:user.id};
    return currentuser;
}
async refreshToken(userId:string,email:string){
    const {accessToken,refreshToken}=await this.generateToken(userId);
    return{
        id:userId,
        email:email,
        accessToken,
        refreshToken
    }
}
//async signOut(userId: string) {
   // return await this.userService.updateHashedRefreshToken(userId, null);
 // }
 }
