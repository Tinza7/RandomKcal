import { Module } from '@nestjs/common';
import { RandomHistoryController } from './random-history.controller.js';
import { RandomHistoryService } from './random-history.service.js';

@Module({
  controllers: [RandomHistoryController],
  providers: [RandomHistoryService],
})
export class RandomHistoryModule {}
