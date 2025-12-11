import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { EquipmentCategoryDto } from './dto/equipment-category.dto';

@Injectable()
export class EquipmentCategoryService {
  constructor(private databaseService: DatabaseService) {}

  async getAllCategories(): Promise<any[]> {
    const results = await this.databaseService.query('SELECT * FROM equipment_category');
    return results as any[];
  }

  async addCategory(category: EquipmentCategoryDto): Promise<any> {
    const result = await this.databaseService.execute(
      `INSERT INTO equipment_category (category_name, description)
       VALUES (?, ?)`,
      [category.category_name, category.description]
    );

    return {
      category_id: result.insertId,
      ...category,
    };
  }

  async updateCategory(categoryId: number, category: EquipmentCategoryDto): Promise<{ message: string }> {
    await this.databaseService.execute(
      `UPDATE equipment_category SET category_name=?, description=?
       WHERE category_id=?`,
      [category.category_name, category.description, categoryId]
    );

    return { message: `Category with ID ${categoryId} updated successfully.` };
  }

  async deleteCategory(categoryId: number): Promise<{ message: string }> {
    await this.databaseService.execute(
      'DELETE FROM equipment_category WHERE category_id=?',
      [categoryId]
    );

    return { message: `Category with ID ${categoryId} deleted successfully.` };
  }
}