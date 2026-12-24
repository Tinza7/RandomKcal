import { Module } from '@nestjs/common';
import { IngredientController } from './ingredient.controller.js';
import { IngredientService } from './ingredient.service.js';

@Module({
  controllers: [IngredientController],
  providers: [IngredientService],
})
export class NutritionModule {}
