import { Controller, Post, Body, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserCreateDto, LoginRequestDto, TokenResponseDto } from './dto/users.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) { }

  @Post('signup')
  async signup(@Body() userDto: UserCreateDto): Promise<{ message: string }> {
    return this.usersService.signup(userDto);
  }

  @Post('login')
  async login(@Body() loginDto: LoginRequestDto): Promise<TokenResponseDto> {
    return this.usersService.login(loginDto);
  }

  @Get()
  async getAllUsers() {
    return this.usersService.getAllUsers();
  }
}