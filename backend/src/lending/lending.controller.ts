import { Controller, Get, Post, Body, Param, Query, UseGuards, Request } from '@nestjs/common';
import { LendingService } from './lending.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { LendingRequestCreateDto, RejectRequestDto } from './dto/lending.dto';

@Controller('lending')
@UseGuards(JwtAuthGuard, RolesGuard)
export class LendingController {
  constructor(private readonly lendingService: LendingService) {}

  @Post('request')
  @Roles('Student', 'Staff')
  async createLendingRequest(
    @Body() requestData: LendingRequestCreateDto,
    @Request() req: any,
  ) {
    return this.lendingService.createLendingRequest(requestData, req.user.user_id);
  }

  @Post('approve/:request_id')
  @Roles('Admin', 'Staff')
  async approveRequest(@Param('request_id') requestId: number, @Request() req: any) {
    return this.lendingService.approveRequest(requestId, req.user.user_id);
  }

  @Post('reject/:request_id')
  @Roles('Admin', 'Staff')
  async rejectRequest(
    @Param('request_id') requestId: number,
    @Body() body: RejectRequestDto,
    @Request() req: any,
  ) {
    return this.lendingService.rejectRequest(requestId, req.user.user_id, body.reason);
  }

  @Post('return/:request_id')
  @Roles('Admin', 'Staff')
  async returnRequest(@Param('request_id') requestId: number) {
    return this.lendingService.returnRequest(requestId);
  }

  @Get('overdue')
  @Roles('Admin', 'Staff')
  async getOverdueLoans() {
    return this.lendingService.getOverdueLoans();
  }

  @Get()
  @Roles('Admin', 'Staff')
  async listAllRequests() {
    return this.lendingService.listAllRequests();
  }

  @Get('requests')
  @Roles('Admin', 'Staff')
  async listRequestsByStatus(@Query('status') status?: string) {
    return this.lendingService.listRequestsByStatus(status);
  }

  @Get(':request_id')
  @Roles('Admin', 'Staff')
  async getRequest(@Param('request_id') requestId: number) {
    return this.lendingService.getRequest(requestId);
  }
}