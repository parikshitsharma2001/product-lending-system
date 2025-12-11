import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { RepairLogCreateDto, RepairLogUpdateDto, RepairLogResponseDto } from './dto/analytics.dto';

@Injectable()
export class AnalyticsService {
  constructor(private databaseService: DatabaseService) {}

  async getTopRequested(): Promise<any[]> {
    const query = `
      SELECT E.name AS equipment_name, SUM(R.quantity) AS total_units_borrowed
      FROM lending_requests R JOIN equipment E ON R.equipment_id = E.equipment_id
      GROUP BY E.equipment_id, E.name ORDER BY total_units_borrowed DESC LIMIT 5
    `;
    const results = await this.databaseService.query(query);
    return results as any[];
  }

  async getAverageDuration(): Promise<any[]> {
    const query = `
      SELECT E.name AS equipment_name, AVG(DATEDIFF(R.return_date, R.borrow_date)) AS avg_loan_duration_days
      FROM lending_requests R JOIN equipment E ON R.equipment_id = E.equipment_id
      WHERE R.status = 'Returned' AND R.borrow_date IS NOT NULL AND R.return_date IS NOT NULL
      GROUP BY E.name ORDER BY avg_loan_duration_days DESC
    `;
    const results = await this.databaseService.query(query);
    return results as any[];
  }

  async logDamage(logData: RepairLogCreateDto, userId: number): Promise<RepairLogResponseDto> {
    const result = await this.databaseService.execute(
      'INSERT INTO repair_log (equipment_id, damage_description, reported_by_user_id, report_date) VALUES (?, ?, ?, CURDATE())',
      [logData.equipment_id, logData.damage_description, userId]
    );

    return {
      log_id: result.insertId,
      equipment_id: logData.equipment_id,
      damage_description: logData.damage_description,
      reported_by_user_id: userId,
      report_date: new Date().toISOString().split('T')[0],
    };
  }

  async completeRepair(logId: number, updateData: RepairLogUpdateDto): Promise<{ message: string }> {
    const result = await this.databaseService.execute(
      'UPDATE repair_log SET repair_cost = ?, repaired_by = ?, repair_date = CURDATE() WHERE log_id = ? AND repair_date IS NULL',
      [updateData.repair_cost, updateData.repaired_by, logId]
    );

    if (result.affectedRows === 0) {
      throw new NotFoundException('Repair log not found or already completed.');
    }

    return { message: `Repair log ${logId} marked as completed.` };
  }
}