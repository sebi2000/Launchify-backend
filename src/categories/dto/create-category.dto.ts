import { IsString, Length, IsOptional, IsMongoId } from 'class-validator';

export class CreateCategoryDto {
  @IsString()
  @Length(1,160)
  name: string;

  @IsOptional()
  @IsMongoId()
  parentId?: string;
}
