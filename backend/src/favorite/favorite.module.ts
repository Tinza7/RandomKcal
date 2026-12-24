import { Module } from '@nestjs/common';
import { FoodModule } from '../food/food.module.js';
import { FavoriteController } from './favorite.controller.js';
import { FavoriteService } from './favorite.service.js';

@Module({
  imports: [FoodModule],
  controllers: [FavoriteController],
  providers: [FavoriteService],
})
export class FavoriteModule {}
