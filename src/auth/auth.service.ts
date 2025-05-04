import { BadRequestException, ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { hash, verify } from 'argon2';
import { AuthDto, LawyerAuthDto } from 'src/user/dto/auth.dto';
import { UserService } from 'src/user/user.service';
import { AuthJwtPayload } from './authpayload';
import { JwtService } from '@nestjs/jwt';
import refreshConfig from './config/refresh.config';
import { ConfigType } from '@nestjs/config';
import { MailService } from 'src/user/mail.service';
import { Role } from '@prisma/client';


@Injectable()
export class AuthService {
    constructor(
        private readonly userService: UserService,
        private readonly jwtService: JwtService,
        private readonly mailService: MailService,
        @Inject(refreshConfig.KEY) private refreshtoken: ConfigType<typeof refreshConfig>,
    ) {}
    async signup(dto: AuthDto) {
        const user = await this.userService.finduser(dto.email);
        if (user) {
            throw new ConflictException('User already exists!');
        }
        return this.userService.create(dto);
    }

    async validateLocalUser(email: string, password: string) {
        const user = await this.userService.finduser(email);
        if (!user) throw new UnauthorizedException('User not found!');
        const isConfirmedLawyer = user.lawyer?.status === 'ACCEPTED';
        const isPasswordMatched = await verify(user.password, password);
        if (!isPasswordMatched)
            throw new UnauthorizedException('Invalid Credentials!');
        return {
          id: user.id,
          email: user.email,
          firstname: user.firstname,
          lastname: user.lastname,
       role:user.role
      };
    }
  
    async login(userId: string,role:Role, email?: string,) {
        const user = await this.userService.findone(userId);
        if (!user) {
            throw new UnauthorizedException('User not found');
        }
        const isConfirmedLawyer = user.lawyer?.status === 'ACCEPTED';
     
        if (user.lawyer && (user.lawyer.status === 'PENDING' || user.lawyer.status === 'REFUSED')) {
            throw new UnauthorizedException('Access denied: Lawyer account is not approved');
        }
        const { accessToken, refreshToken } = await this.generateToken(userId);
  
        return {
          id: userId,
          email,
          firstname: user.firstname,
          lastname: user.lastname,
          role,
          accessToken,
          refreshToken,
      };
    }
 
    async generateToken(userId: string) {
        const payload: AuthJwtPayload = { sub: userId };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload),
            this.jwtService.signAsync(payload, this.refreshtoken)
        ]);
        return {
            accessToken,
            refreshToken
        };
    }
    
    async validateJwtUser(userId: string) {
        const user = await this.userService.findone(userId);
        if (!user) throw new UnauthorizedException("User not found!");
        return { 
            id: user.id,
            role:user.role,
        };
    }

    async validateRefresh(userId: string) {
        const user = await this.userService.findone(userId);
        if (!user) throw new UnauthorizedException("User not found!");
        return { id: user.id };
    }

    async refreshToken(userId: string, email: string) {
        const { accessToken, refreshToken } = await this.generateToken(userId);
        return {
            id: userId,
            email: email,
            accessToken,
            refreshToken
        };
    }
    async signupLawyer(dto: LawyerAuthDto, files: Express.Multer.File[]) {
      const user = await this.userService.finduser(dto.email);
      if (user) {
        throw new ConflictException('User already exists!');
      }
    
    
      const documents = files.map((file) => ({
        name: file.originalname,
        url: `/uploads/${file.filename}`,
        type: file.mimetype,
        size: file.size,
      }));
    
      const createdUser = await this.userService.createlawyer(dto, files); 
    
      return createdUser;
    }

}
 
 /* async forgotPassword(email: string) {
    const resetToken = this.generateResetToken(email);

    try {
      await this.mailService.sendPasswordResetEmail(email, resetToken);
      return { message: 'Password reset email sent successfully' };
    } catch (err) {
      throw new Error('Failed to send password reset email');
    }
  }
  private generateResetToken(email: string): string {
    const payload = { email }; 
    const secret = process.env.JWT_SECRET;  
    const expiresIn = '1h';  
  
    if (!secret) {
      throw new Error("JWT_SECRET is not defined in the environment variables");
    }
    return this.jwtService.sign(payload, { secret, expiresIn });
  }
  async resetPassword(dto: ChangePasswordDto) {
    const { token, newPassword } = dto;
  
    try {
      const decoded = await this.jwtService.verifyAsync(token);
      console.log("Decoded Token:", decoded); 
      if (!decoded.email) {
        throw new UnauthorizedException("Invalid token: email is missing");
      }
      
      const email = decoded.email; 
      const id = decoded.id;
      const user = await this.userService.finduser(email);
      if (!user) {
        throw new UnauthorizedException("User not found");
      }
      await this.userService.updateUser(user.id, { 
        password: newPassword,  
        resetToken: undefined 
      });
  
      return { message: "Password has been reset successfully" };
    } catch (error) {
      console.error("Password reset failed:", error);
      throw new UnauthorizedException("Invalid or expired reset token");
    }
  }
}  
  */
  

//async signOut(userId: string) {
   // return await this.userService.updateHashedRefreshToken(userId, null);
 // }
 
