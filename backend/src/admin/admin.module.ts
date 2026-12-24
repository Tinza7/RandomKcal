import { Module } from '@nestjs/common';
import { CategoryModule } from '../category/category.module.js';
import { FoodModule } from '../food/food.module.js';
import { AdminCategoryController } from './admin-category.controller.js';
import { AdminFoodController } from './admin-food.controller.js';

@Module({
  imports: [CategoryModule, FoodModule],
  controllers: [AdminCategoryController, AdminFoodController],
})
export class AdminModule {}
