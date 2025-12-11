import { Module } from '@nestjs/common';
import { LendingController } from './lending.controller';
import { LendingService } from './lending.service';

@Module({
  controllers: [LendingController],
  providers: [LendingService],
})
export class LendingModule {}