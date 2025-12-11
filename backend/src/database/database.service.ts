import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as mysql from 'mysql2/promise';

@Injectable()
export class DatabaseService {
  private pool: mysql.Pool;

  constructor(private configService: ConfigService) {
    this.pool = mysql.createPool({
      host: this.configService.get<string>('DB_HOST'),
      port: parseInt(this.configService.get<string>('DB_PORT')),
      user: this.configService.get<string>('DB_USER'),
      password: this.configService.get<string>('DB_PASSWORD'),
      database: this.configService.get<string>('DB_NAME'),
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
  }

  async getConnection(): Promise<mysql.PoolConnection> {
    return await this.pool.getConnection();
  }

  async query<T = any>(sql: string, params?: any[]): Promise<T> {
    const connection = await this.getConnection();
    try {
      const [results] = await connection.query(sql, params);
      return results as T;
    } finally {
      connection.release();
    }
  }

  async execute(sql: string, params?: any[]): Promise<any> {
    const connection = await this.getConnection();
    try {
      const [result] = await connection.execute(sql, params);
      return result;
    } finally {
      connection.release();
    }
  }
}