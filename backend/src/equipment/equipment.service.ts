import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { EquipmentDto, EquipmentCreateDto, EquipmentResponseDto } from './dto/equipment.dto';

@Injectable()
export class EquipmentService {
  constructor(private databaseService: DatabaseService) {}

  async listEquipment(categoryId?: number, searchTerm?: string): Promise<any[]> {
    try {
      let query = `
        SELECT 
          E.equipment_id, E.name, E.category_id, E.total_quantity, E.available_quantity
        FROM 
          equipment E
        JOIN 
          equipment_category C ON E.category_id = C.category_id
        WHERE 
          E.available_quantity > 0
      `;
      const params: any[] = [];

      if (categoryId) {
        query += ' AND E.category_id = ?';
        params.push(categoryId);
      }

      if (searchTerm) {
        query += ' AND E.name LIKE ?';
        params.push(`%${searchTerm}%`);
      }

      const results = await this.databaseService.query(query, params);
      return results as any[];
    } catch (error) {
      console.error('Error listing equipment:', error);
      throw new InternalServerErrorException('Server error retrieving equipment list.');
    }
  }

  async getAllEquipment(): Promise<any[]> {
    const results = await this.databaseService.query('SELECT * FROM equipment');
    return results as any[];
  }

  async addEquipment(equipment: EquipmentCreateDto): Promise<EquipmentResponseDto> {
    const result = await this.databaseService.execute(
      `INSERT INTO equipment (name, category_id, total_quantity, available_quantity)
       VALUES (?, ?, ?, ?)`,
      [equipment.name, equipment.category_id, equipment.total_quantity, equipment.total_quantity]
    );

    return {
      equipment_id: result.insertId,
      name: equipment.name,
      category_id: equipment.category_id,
      total_quantity: equipment.total_quantity,
      available_quantity: equipment.total_quantity,
    };
  }

  async updateEquipment(equipmentId: number, equipment: EquipmentDto): Promise<{ message: string }> {
    await this.databaseService.execute(
      `UPDATE equipment SET name=?, category_id=?, total_quantity=?, available_quantity=?
       WHERE equipment_id=?`,
      [equipment.name, equipment.category_id, equipment.total_quantity, equipment.available_quantity, equipmentId]
    );

    return { message: `Equipment with ID ${equipmentId} updated successfully.` };
  }

  async deleteEquipment(equipmentId: number): Promise<{ message: string }> {
    await this.databaseService.execute(
      'DELETE FROM equipment WHERE equipment_id=?',
      [equipmentId]
    );

    return { message: `Equipment with ID ${equipmentId} deleted successfully.` };
  }
}