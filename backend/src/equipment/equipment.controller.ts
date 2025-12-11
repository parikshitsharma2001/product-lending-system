import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { EquipmentService } from './equipment.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EquipmentDto, EquipmentCreateDto } from './dto/equipment.dto';

@Controller('equipment')
@UseGuards(JwtAuthGuard)
export class EquipmentController {
  constructor(private readonly equipmentService: EquipmentService) {}

  @Get()
  async listEquipment(
    @Query('category_id') categoryId?: number,
    @Query('search_term') searchTerm?: string,
  ) {
    return this.equipmentService.listEquipment(categoryId, searchTerm);
  }

  @Post()
  async addEquipment(@Body() equipment: EquipmentCreateDto) {
    return this.equipmentService.addEquipment(equipment);
  }

  @Put(':equipment_id')
  async updateEquipment(
    @Param('equipment_id') equipmentId: number,
    @Body() equipment: EquipmentDto,
  ) {
    return this.equipmentService.updateEquipment(equipmentId, equipment);
  }

  @Delete(':equipment_id')
  async deleteEquipment(@Param('equipment_id') equipmentId: number) {
    return this.equipmentService.deleteEquipment(equipmentId);
  }
}