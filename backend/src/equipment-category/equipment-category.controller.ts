import { Controller, Get, Post, Put, Delete, Body, Param } from '@nestjs/common';
import { EquipmentCategoryService } from './equipment-category.service';
import { EquipmentCategoryDto } from './dto/equipment-category.dto';

@Controller('equipment_category')
export class EquipmentCategoryController {
  constructor(private readonly equipmentCategoryService: EquipmentCategoryService) {}

  @Get()
  async getAllCategories() {
    return this.equipmentCategoryService.getAllCategories();
  }

  @Post()
  async addCategory(@Body() category: EquipmentCategoryDto) {
    return this.equipmentCategoryService.addCategory(category);
  }

  @Put(':category_id')
  async updateCategory(
    @Param('category_id') categoryId: number,
    @Body() category: EquipmentCategoryDto,
  ) {
    return this.equipmentCategoryService.updateCategory(categoryId, category);
  }

  @Delete(':category_id')
  async deleteCategory(@Param('category_id') categoryId: number) {
    return this.equipmentCategoryService.deleteCategory(categoryId);
  }
}