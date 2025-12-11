import { IsString, MaxLength } from 'class-validator';

export class EquipmentCategoryDto {
  @IsString()
  @MaxLength(100)
  category_name: string;

  @IsString()
  description: string;
}