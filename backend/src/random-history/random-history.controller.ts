import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/auth.decorators.js';
import type { AuthUser } from '../auth/auth.decorators.js';
import { RandomHistoryService } from './random-history.service.js';

@Controller('random-history')
export class RandomHistoryController {
  constructor(private readonly randomHistoryService: RandomHistoryService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.randomHistoryService.findAll(user.id);
  }
}
