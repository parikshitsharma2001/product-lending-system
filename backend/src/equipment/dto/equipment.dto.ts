import { IsString, IsInt, Min, MaxLength } from 'class-validator';

export class EquipmentDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsInt()
  category_id: number;

  @IsInt()
  @Min(0)
  total_quantity: number;

  @IsInt()
  @Min(0)
  available_quantity: number;
}

export class EquipmentCreateDto {
  @IsString()
  @MaxLength(255)
  name: string;

  @IsInt()
  category_id: number;

  @IsInt()
  @Min(0)
  total_quantity: number;
}

export class EquipmentResponseDto {
  equipment_id: number;
  name: string;
  category_id: number;
  total_quantity: number;
  available_quantity: number;
}