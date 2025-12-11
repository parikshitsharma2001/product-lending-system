import { Module } from '@nestjs/common';
import { EquipmentCategoryController } from './equipment-category.controller';
import { EquipmentCategoryService } from './equipment-category.service';

@Module({
  controllers: [EquipmentCategoryController],
  providers: [EquipmentCategoryService],
})
export class EquipmentCategoryModule {}