import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { LendingRequestCreateDto, LendingRequestResponseDto, OverdueNotificationDto } from './dto/lending.dto';

@Injectable()
export class LendingService {
  constructor(private databaseService: DatabaseService) {}

  async createLendingRequest(
    requestData: LendingRequestCreateDto,
    userId: number,
  ): Promise<LendingRequestResponseDto> {
    const connection = await this.databaseService.getConnection();
    try {
      await connection.beginTransaction();

      // Check available quantity
      const [equipmentRows]: any = await connection.query(
        'SELECT available_quantity FROM equipment WHERE equipment_id = ?',
        [requestData.equipment_id]
      );

      if (!equipmentRows || equipmentRows.length === 0 || equipmentRows[0].available_quantity < requestData.quantity) {
        throw new BadRequestException('Insufficient quantity available.');
      }

      // Insert lending request
      const [result]: any = await connection.execute(
        `INSERT INTO lending_requests 
          (equipment_id, requester_id, request_date, expected_return_date, quantity, status)
        VALUES (?, ?, NOW(), ?, ?, 'Pending')`,
        [requestData.equipment_id, userId, requestData.expected_return_date, requestData.quantity]
      );

      await connection.commit();

      return {
        request_id: result.insertId,
        equipment_id: requestData.equipment_id,
        requester_id: userId,
        request_date: new Date().toISOString(),
        expected_return_date: requestData.expected_return_date,
        quantity: requestData.quantity,
        status: 'Pending',
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async approveRequest(requestId: number, approverId: number): Promise<{ message: string }> {
    const connection = await this.databaseService.getConnection();
    try {
      await connection.beginTransaction();

      // Get request details
      const [requestRows]: any = await connection.query(
        "SELECT equipment_id, quantity FROM lending_requests WHERE request_id = ? AND status = 'Pending'",
        [requestId]
      );

      if (!requestRows || requestRows.length === 0) {
        throw new NotFoundException("Request not found or not in 'Pending' status.");
      }

      const request = requestRows[0];

      // Check available quantity
      const [equipmentRows]: any = await connection.query(
        'SELECT available_quantity FROM equipment WHERE equipment_id = ?',
        [request.equipment_id]
      );

      if (!equipmentRows || equipmentRows.length === 0 || equipmentRows[0].available_quantity < request.quantity) {
        throw new BadRequestException('Insufficient quantity available to approve this request.');
      }

      // Update request status
      await connection.execute(
        "UPDATE lending_requests SET status = 'Issued', approver_id = ?, borrow_date = CURDATE() WHERE request_id = ?",
        [approverId, requestId]
      );

      // Update equipment quantity
      await connection.execute(
        'UPDATE equipment SET available_quantity = available_quantity - ? WHERE equipment_id = ?',
        [request.quantity, request.equipment_id]
      );

      await connection.commit();

      return { message: `Request ${requestId} approved and item issued.` };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async rejectRequest(
    requestId: number,
    approverId: number,
    reason?: string,
  ): Promise<{ message: string; rejection_reason?: string }> {
    const connection = await this.databaseService.getConnection();
    try {
      // Check if request exists and is pending
      const [requestRows]: any = await connection.query(
        'SELECT status FROM lending_requests WHERE request_id = ?',
        [requestId]
      );

      if (!requestRows || requestRows.length === 0) {
        throw new NotFoundException('Request not found.');
      }

      if (requestRows[0].status !== 'Pending') {
        throw new BadRequestException("Only requests in 'Pending' status can be rejected.");
      }

      // Update request status
      try {
        await connection.execute(
          'UPDATE lending_requests SET status = ?, approver_id = ?, rejection_reason = ? WHERE request_id = ?',
          ['Rejected', approverId, reason?.substring(0, 1000), requestId]
        );
      } catch (error) {
        // Fallback if rejection_reason column doesn't exist
        await connection.execute(
          'UPDATE lending_requests SET status = ?, approver_id = ? WHERE request_id = ?',
          ['Rejected', approverId, requestId]
        );
      }

      return {
        message: `Request ${requestId} rejected.`,
        rejection_reason: reason,
      };
    } finally {
      connection.release();
    }
  }

  async returnRequest(requestId: number): Promise<{ message: string }> {
    const connection = await this.databaseService.getConnection();
    try {
      await connection.beginTransaction();

      // Get request details
      const [requestRows]: any = await connection.query(
        "SELECT equipment_id, quantity FROM lending_requests WHERE request_id = ? AND status = 'Issued'",
        [requestId]
      );

      if (!requestRows || requestRows.length === 0) {
        throw new NotFoundException("Request not found or not in 'Issued' status.");
      }

      const request = requestRows[0];

      // Update request status
      await connection.execute(
        "UPDATE lending_requests SET status = 'Returned', return_date = CURDATE() WHERE request_id = ?",
        [requestId]
      );

      // Update equipment quantity
      await connection.execute(
        'UPDATE equipment SET available_quantity = available_quantity + ? WHERE equipment_id = ?',
        [request.quantity, request.equipment_id]
      );

      await connection.commit();

      return { message: `Item from request ${requestId} returned successfully.` };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async getOverdueLoans(): Promise<OverdueNotificationDto[]> {
    const query = `
      SELECT
        R.request_id, U.full_name AS borrower_name, U.email AS requester_email, 
        E.name AS equipment_name, R.expected_return_date
      FROM lending_requests R
      JOIN users U ON R.requester_id = U.user_id
      JOIN equipment E ON R.equipment_id = E.equipment_id
      WHERE
        R.status = 'Issued' 
        AND R.expected_return_date < CURDATE()
    `;

    const results = await this.databaseService.query<OverdueNotificationDto[]>(query);
    return results;
  }

  async listAllRequests(): Promise<LendingRequestResponseDto[]> {
    const results = await this.databaseService.query<any[]>(
      'SELECT * FROM lending_requests ORDER BY request_date DESC'
    );
    return results.map(this.mapToResponse);
  }

  async listRequestsByStatus(status?: string): Promise<LendingRequestResponseDto[]> {
    let query = 'SELECT * FROM lending_requests';
    const params: any[] = [];

    if (status) {
      query += ' WHERE status = ?';
      params.push(status);
    }

    query += ' ORDER BY request_date DESC';

    const results = await this.databaseService.query<any[]>(query, params);
    return results.map(this.mapToResponse);
  }

  async getRequest(requestId: number): Promise<LendingRequestResponseDto> {
    const results = await this.databaseService.query<any[]>(
      'SELECT * FROM lending_requests WHERE request_id = ?',
      [requestId]
    );

    if (!results || results.length === 0) {
      throw new NotFoundException('Request not found.');
    }

    return this.mapToResponse(results[0]);
  }

  private mapToResponse(row: any): LendingRequestResponseDto {
    return {
      request_id: row.request_id,
      equipment_id: row.equipment_id,
      requester_id: row.requester_id,
      request_date: row.request_date,
      expected_return_date: row.expected_return_date,
      quantity: row.quantity,
      status: row.status,
      borrow_date: row.borrow_date,
    };
  }
}