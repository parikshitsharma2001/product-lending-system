import { IsString, IsEmail, IsOptional, Matches, MaxLength } from 'class-validator';

export class UserCreateDto {
  @IsString()
  @MaxLength(100)
  username: string;

  @IsString()
  password: string;

  @IsString()
  @MaxLength(255)
  full_name: string;

  @IsEmail()
  @MaxLength(150)
  email: string;

  @IsOptional()
  @IsString()
  @MaxLength(15)
  phone?: string;

  @IsString()
  @Matches(/^(Student|Staff|Admin)$/)
  role: string;
}

export class LoginRequestDto {
  @IsString()
  username: string;

  @IsString()
  password: string;
}

export class TokenResponseDto {
  access_token: string;
  token_type: string;
  user_id: number;
  role: string;
  full_name: string;
}