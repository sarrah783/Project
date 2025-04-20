import { Body, Controller, Get, Param, Patch, Post, Put, Req, Request, SetMetadata, UnauthorizedException, UploadedFile, UploadedFiles, UseGuards, UseInterceptors } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthDto, LawyerAuthDto } from 'src/user/dto/auth.dto';
import { LocalGuard } from './guard/local/local.guard';
import { RefreshGuard } from './guard/refresh/refresh.guard';
import { Public } from './guard/public';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @Public()
  @Post('signup')
  signup(@Body() dto: AuthDto) {
    return this.authService.signup(dto);
  }
    @Public()
    @UseGuards(LocalGuard)
    @Post('signin')
    login(@Request() req){
       return this.authService.login(req.user.id,req.user.role,req.user.email)
    }

    @Get('protected')
    getall(@Request()req){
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


   /* @Public()
    @Post('forgot-password')
    async forgotPassword(@Body() dto: Forgotpassdto) {
      return this.authService.forgotPassword(dto.email);
    }
  @Public()
  @Post('reset-password')
    async resetPassword(@Body() dto: ChangePasswordDto) {
      return this.authService.resetPassword(dto);
    }*/
   @Public()
      @Post('signup_lawyer')
      @UseInterceptors(FilesInterceptor('documents', 10, {  // Ensure 'documents' is correct
        storage: diskStorage({
          destination: './uploads',
          filename: (req, file, callback) => {
            const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
            callback(null, `${file.fieldname}-${uniqueSuffix}${extname(file.originalname)}`);
          },
        }),
      }))
      signupLawyer(
        @Body() dto: LawyerAuthDto,
        @UploadedFiles() files: Express.Multer.File[],
      ) {
        console.log('Received files:', files);
        if (!files || files.length === 0) {
          throw new Error('Documents are required to become a lawyer');
        }
        console.log('Form data:', dto); 
        return this.authService.signupLawyer(dto, files);
      }}

