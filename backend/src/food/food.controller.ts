import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser, Public } from '../auth/auth.decorators.js';
import type { AuthUser } from '../auth/auth.decorators.js';
import { randomFoodSchema, saveFoodSchema } from './food.schema.js';
import type { RandomFoodQuery, SaveFoodDto } from './food.schema.js';
import { FoodService } from './food.service.js';

@Controller('foods')
export class FoodController {
  constructor(private readonly foodService: FoodService) {}

  @Public()
  @Get('random')
  @Header('Cache-Control', 'no-store')
  findRandom(
    @Query({ schema: randomFoodSchema }) query: RandomFoodQuery,
    @CurrentUser() user?: AuthUser,
  ) {
    return this.foodService.findRandom(query, user?.id);
  }

  @Get('mine')
  findMine(@CurrentUser() user: AuthUser) {
    return this.foodService.findOwned(user.id);
  }

  // ต้องอยู่หลัง random และ mine ไม่งั้นคำเหล่านั้นจะถูกมองเป็น :id
  @Public()
  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user?: AuthUser) {
    return this.foodService.findOne(id, user?.id);
  }

  @Post()
  create(
    @CurrentUser() user: AuthUser,
    @Body({ schema: saveFoodSchema }) dto: SaveFoodDto,
  ) {
    return this.foodService.create(user.id, dto);
  }

  @Put(':id')
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body({ schema: saveFoodSchema }) dto: SaveFoodDto,
  ) {
    return this.foodService.update(user.id, id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.foodService.remove(user.id, id);
  }
}
