import { Injectable, BadRequestException, UnauthorizedException, InternalServerErrorException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { AuthService } from '../auth/auth.service';
import { UserCreateDto, LoginRequestDto, TokenResponseDto } from './dto/users.dto';

@Injectable()
export class UsersService {
  constructor(
    private databaseService: DatabaseService,
    private authService: AuthService,
  ) { }

  async signup(userDto: UserCreateDto): Promise<{ message: string }> {
    try {
      // Check if username already exists
      const existingUser = await this.databaseService.query(
        'SELECT user_id FROM users WHERE username = ?',
        [userDto.username]
      );

      if (Array.isArray(existingUser) && existingUser.length > 0) {
        throw new BadRequestException('Username already exists');
      }

      // Hash password
      const hashedPassword = await this.authService.hashPassword(userDto.password);

      // Insert user
      await this.databaseService.execute(
        `INSERT INTO users (username, password_hash, full_name, email, phone_number, role)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [userDto.username, hashedPassword, userDto.full_name, userDto.email, userDto.phone, userDto.role]
      );

      return { message: `User '${userDto.username}' created successfully!` };
    } catch (error) {
      if (error instanceof BadRequestException) {
        throw error;
      }
      console.error('Signup error:', error);
      throw new InternalServerErrorException('Internal server error');
    }
  }

  async login(loginDto: LoginRequestDto): Promise<TokenResponseDto> {
    try {
      // Get user from database
      const users = await this.databaseService.query<any[]>(
        'SELECT user_id, username, password_hash, role, full_name FROM users WHERE username = ?',
        [loginDto.username]
      );

      if (!Array.isArray(users) || users.length === 0) {
        throw new UnauthorizedException('Incorrect username or password');
      }

      const user = users[0];

      // Verify password
      const isPasswordValid = await this.authService.verifyPassword(
        loginDto.password,
        user.password_hash
      );

      if (!isPasswordValid) {
        throw new UnauthorizedException('Incorrect username or password');
      }

      // Create JWT token
      const token = this.authService.createAccessToken({
        user_id: user.user_id,
        role: user.role,
      });

      return {
        access_token: token,
        token_type: 'bearer',
        user_id: user.user_id,
        role: user.role,
        full_name: user.full_name,
      };
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      console.error('Login error:', error);
      throw new InternalServerErrorException('Internal server error');
    }
  }

  async getAllUsers(): Promise<UserCreateDto[]> {
    try {
      const results = await this.databaseService.query(`SELECT * FROM users`);
      return results as any[];
    } catch (error) {
      console.error('Error listing users:', error);
      throw new InternalServerErrorException('Server error retrieving user list.');
    }
  }
}