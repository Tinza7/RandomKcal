import { Module, StandardSchemaValidationPipe } from '@nestjs/common';
import { APP_PIPE } from '@nestjs/core';
import { AdminModule } from './admin/admin.module.js';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AuthModule } from './auth/auth.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { CategoryModule } from './category/category.module.js';
import { FavoriteModule } from './favorite/favorite.module.js';
import { FoodModule } from './food/food.module.js';
import { NutritionModule } from './nutrition/nutrition.module.js';
import { RandomHistoryModule } from './random-history/random-history.module.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    CategoryModule,
    FoodModule,
    NutritionModule,
    FavoriteModule,
    RandomHistoryModule,
    AdminModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    // ตรวจ input ทุกตัวที่ระบุ { schema } ก่อนถึง controller
    { provide: APP_PIPE, useClass: StandardSchemaValidationPipe },
  ],
})
export class AppModule {}
