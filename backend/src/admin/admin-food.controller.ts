import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { AdminOnly } from '../auth/auth.decorators.js';
import { saveFoodSchema } from '../food/food.schema.js';
import type { SaveFoodDto } from '../food/food.schema.js';
import { FoodService } from '../food/food.service.js';

// เจ้าของ = null หมายถึง System Food แอดมินจึงแตะเมนูส่วนตัวของผู้ใช้ผ่านที่นี่ไม่ได้
const SYSTEM = null;

@AdminOnly()
@Controller('admin/foods')
export class AdminFoodController {
  constructor(private readonly foodService: FoodService) {}

  @Get()
  findAll() {
    return this.foodService.findOwned(SYSTEM);
  }

  @Post()
  create(@Body({ schema: saveFoodSchema }) dto: SaveFoodDto) {
    return this.foodService.create(SYSTEM, dto);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body({ schema: saveFoodSchema }) dto: SaveFoodDto,
  ) {
    return this.foodService.update(SYSTEM, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.foodService.remove(SYSTEM, id);
  }
}
