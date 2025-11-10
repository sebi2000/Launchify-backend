import { IsEmail, IsString, MinLength, Length, IsOptional, Matches } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  password: string;

  @IsOptional() @IsString() @Length(1,60)
  name?: string;

  @IsString() @Length(3,40) @Matches(/^[a-z0-9-]+$/,{ message: 'siteName may contain lowercase letters, numbers, hyphen only'})
  siteName: string;
}
