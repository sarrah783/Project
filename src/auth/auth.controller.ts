import { Body, Controller, Get, Post, Request, SetMetadata, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto } from 'src/user/dto/auth.dto';
import { LocalGuard } from './guard/local/local.guard';
import { JwtAuthGuard } from './guard/jwt-auth/jwt-auth.guard';
import { RefreshGuard } from './guard/refresh/refresh.guard';
import { Public } from './guard/public';


@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
   @Post('signup')
    signup(@Body() dto:AuthDto){
      return this.authService.signup(dto)
    }
    @Public()
    @UseGuards(LocalGuard)
    @Post('signin')
    login(@Request() req){
       return this.authService.login(req.user.id,req.user.role,req.user.email)
    }

    @Get('protected')
    getAll(@Request()req){
      return {
        message:`hello`
      }
    }
    @Public()
    @UseGuards(RefreshGuard)
    @Post("refresh")
    refreshtoken(@Request()req){
      return this.authService.refreshToken(req.user.id,req.user.email);
    }

}
