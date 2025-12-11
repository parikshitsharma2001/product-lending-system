import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';
import { EquipmentModule } from './equipment/equipment.module';
import { EquipmentCategoryModule } from './equipment-category/equipment-category.module';
import { LendingModule } from './lending/lending.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    DatabaseModule,
    AuthModule,
    UsersModule,
    EquipmentModule,
    EquipmentCategoryModule,
    LendingModule,
    AnalyticsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}