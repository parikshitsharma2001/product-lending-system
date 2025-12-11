import { IsInt, IsString, IsDateString, Min, Matches, IsOptional } from 'class-validator';

export class LendingRequestCreateDto {
  @IsInt()
  equipment_id: number;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsDateString()
  expected_return_date: string;
}

export class LendingRequestResponseDto {
  request_id: number;
  equipment_id: number;
  requester_id: number;
  request_date: string;
  expected_return_date: string;
  quantity: number;
  status: string;
  borrow_date?: string;
}

export class OverdueNotificationDto {
  request_id: number;
  borrower_name: string;
  requester_email: string;
  equipment_name: string;
  expected_return_date: string;
}

export class RejectRequestDto {
  @IsOptional()
  @IsString()
  reason?: string;
}