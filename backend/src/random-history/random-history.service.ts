import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

const MAX_ITEMS = 50;

// การบันทึกประวัติเกิดใน FoodService.findRandom ส่วนไฟล์นี้ใช้อ่านอย่างเดียว
@Injectable()
export class RandomHistoryService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string) {
    const histories = await this.prisma.randomHistory.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: MAX_ITEMS,
      include: { category: true, food: { include: { nutrition: true } } },
    });

    return histories.map(({ food, ...history }) => ({
      id: history.id,
      createdAt: history.createdAt,
      sourceType: history.sourceType,
      categoryFilter: history.category?.name ?? null,
      caloriesFilter: history.caloriesFilter,
      food: {
        id: food.id,
        name: food.name,
        calories: food.nutrition?.calories.toNumber() ?? null,
        isActive: food.isActive, // false = เมนูถูกลบไปแล้ว เปิดดูไม่ได้
      },
    }));
  }
}
