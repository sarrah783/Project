import { IsEmail, IsNotEmpty, IsString, Length } from "class-validator";
export class ChangePasswordDto {
  token: string;         
  
  @IsNotEmpty({ message: 'Password cannot be empty' })
  @Length(5, 20, { message: 'Password must be between 8 and 20 characters' })
  newPassword: string;    
}
  
export class Forgotpassdto{
    @IsEmail()
    email:string
}