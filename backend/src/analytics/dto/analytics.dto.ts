import { IsInt, IsString, IsNumber, Min } from 'class-validator';

export class RepairLogCreateDto {
  @IsInt()
  equipment_id: number;

  @IsString()
  damage_description: string;
}

export class RepairLogUpdateDto {
  @IsNumber()
  @Min(0)
  repair_cost: number;

  @IsString()
  repaired_by: string;
}

export class RepairLogResponseDto {
  log_id: number;
  equipment_id: number;
  damage_description: string;
  reported_by_user_id: number;
  report_date: string;
  repair_cost?: number;
  repair_date?: string;
  repaired_by?: string;
}