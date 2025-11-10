import { IsOptional, IsString, Length, IsArray, ArrayMaxSize, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class SectionDto {
  @IsOptional() @IsString() @Length(1,120)
  heading?: string;

  @IsOptional() @IsString() @Length(1,2000)
  text?: string;

  @IsOptional() @IsString()
  image?: string; // small base64 or URL
}

export class UpdateHomepageDto {
  @IsOptional() @IsString() @Length(1,120)
  title?: string;

  @IsOptional() @IsString() @Length(1,240)
  subtitle?: string;

  @IsOptional() @IsString()
  logoUrl?: string;

  @IsOptional() @IsArray() @ArrayMaxSize(10)
  @IsString({ each: true })
  heroImages?: string[];

  @IsOptional() @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionDto)
  sections?: SectionDto[];

  @IsOptional() @IsString() @Length(1,160)
  footerText?: string;
}
