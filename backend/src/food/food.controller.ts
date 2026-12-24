import { Controller, Get, Query } from '@nestjs/common';
import { Public } from '../auth/auth.decorators.js';
import { FoodService } from './food.service.js';

@Controller('foods')
export class FoodController {
  constructor(private readonly foodService: FoodService) {}

  @Public()
  @Get('random')
  findRandom(@Query('categoryId') categoryId?: string) {
    return this.foodService.findRandom(categoryId);
  }
}
