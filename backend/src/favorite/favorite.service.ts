import { Injectable } from '@nestjs/common';
import { foodInclude, toFoodResponse } from '../food/food.mapper.js';
import { FoodService } from '../food/food.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class FavoriteService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly foodService: FoodService,
  ) {}

  async findAll(userId: string) {
    const favorites = await this.prisma.favorite.findMany({
      where: { userId, food: { isActive: true } },
      orderBy: { createdAt: 'desc' },
      include: { food: { include: foodInclude } },
    });
    return favorites.map(({ food }) => toFoodResponse(food));
  }

  async add(userId: string, foodId: string) {
    // โยน 404 ถ้าผู้ใช้ไม่มีสิทธิ์เห็นเมนูนี้
    await this.foodService.findOne(foodId, userId);

    // upsert = กดซ้ำได้โดยไม่ error และไม่เกิดแถวซ้ำ
    await this.prisma.favorite.upsert({
      where: { userId_foodId: { userId, foodId } },
      update: {},
      create: { userId, foodId },
    });
  }

  async remove(userId: string, foodId: string) {
    await this.prisma.favorite.deleteMany({ where: { userId, foodId } });
  }
}
