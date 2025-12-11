import { Controller, Get, Post, Put, Body, Param, UseGuards, Request } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { RepairLogCreateDto, RepairLogUpdateDto } from './dto/analytics.dto';

@Controller('analytics')
@UseGuards(JwtAuthGuard, RolesGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('usage/top-requested')
  @Roles('Admin')
  async getTopRequested() {
    return this.analyticsService.getTopRequested();
  }

  @Get('usage/average-duration')
  @Roles('Admin')
  async getAverageDuration() {
    return this.analyticsService.getAverageDuration();
  }

  @Post('repair-log')
  async logDamage(@Body() logData: RepairLogCreateDto, @Request() req: any) {
    return this.analyticsService.logDamage(logData, req.user.user_id);
  }

  @Put('repair-log/:log_id')
  @Roles('Admin', 'Staff')
  async completeRepair(
    @Param('log_id') logId: number,
    @Body() updateData: RepairLogUpdateDto,
  ) {
    return this.analyticsService.completeRepair(logId, updateData);
  }
}