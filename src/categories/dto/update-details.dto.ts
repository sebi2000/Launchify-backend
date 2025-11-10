import { IsOptional, IsString, Length, IsNumber, IsInt, Min } from 'class-validator';

export class UpdateDetailsDto {
  @IsOptional() @IsString() @Length(1,120)
  sku?: string;

  @IsOptional() @IsNumber()
  price?: number;

  @IsOptional() @IsInt() @Min(0)
  stock?: number;

  @IsOptional() @IsString() @Length(1,4000)
  description?: string;

  @IsOptional() @IsString()
  image?: string;
}
