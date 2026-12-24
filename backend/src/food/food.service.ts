import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { calculateNutrition } from '../nutrition/calculate-nutrition.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { foodInclude, toFoodResponse } from './food.mapper.js';
import { RandomFoodQuery, SaveFoodDto } from './food.schema.js';

// เจ้าของเมนู: id ของผู้ใช้ = Personal Food, null = System Food
export type FoodOwner = string | null;

@Injectable()
export class FoodService {
  constructor(private readonly prisma: PrismaService) {}

  async findRandom(query: RandomFoodQuery, userId?: string) {
    const where: Prisma.FoodWhereInput = {
      ...this.visibleTo(userId, query.source),
      categoryId: query.categoryId,
      nutrition: query.maxCalories
        ? { calories: { lte: query.maxCalories } }
        : undefined,
    };

    // ลองสุ่มโดยไม่เอาเมนูล่าสุดก่อน ถ้าไม่เหลือเมนูอื่นเลยค่อยยอมให้ซ้ำ
    const food =
      (query.excludeId &&
        (await this.pickRandom({ ...where, id: { not: query.excludeId } }))) ||
      (await this.pickRandom(where));

    if (!food) {
      throw new NotFoundException('ไม่พบเมนูที่ตรงเงื่อนไข');
    }

    if (userId) {
      await this.prisma.randomHistory.create({
        data: {
          userId,
          foodId: food.id,
          sourceType: food.ownerUserId ? 'PERSONAL' : 'SYSTEM',
          categoryId: query.categoryId,
          caloriesFilter: query.maxCalories,
        },
      });
    }
    return toFoodResponse(food);
  }

  async findOne(id: string, userId?: string) {
    const food = await this.prisma.food.findFirst({
      where: { id, ...this.visibleTo(userId) },
      include: foodInclude,
    });
    if (!food) throw new NotFoundException('ไม่พบเมนูนี้');
    return toFoodResponse(food);
  }

  async findOwned(ownerUserId: FoodOwner) {
    const foods = await this.prisma.food.findMany({
      where: { ownerUserId, isActive: true },
      orderBy: { createdAt: 'desc' },
      include: foodInclude,
    });
    return foods.map(toFoodResponse);
  }

  async create(ownerUserId: FoodOwner, dto: SaveFoodDto) {
    const { fields, nutrition, ingredients } = await this.prepare(
      ownerUserId,
      dto,
    );
    const food = await this.prisma.food.create({
      data: {
        ...fields,
        ownerUserId,
        nutrition: nutrition && { create: nutrition },
        ingredients: { create: ingredients },
      },
      include: foodInclude,
    });
    return toFoodResponse(food);
  }

  async update(ownerUserId: FoodOwner, id: string, dto: SaveFoodDto) {
    await this.assertOwned(ownerUserId, id);
    const { fields, nutrition, ingredients } = await this.prepare(
      ownerUserId,
      dto,
    );

    // แทนที่โภชนาการและวัตถุดิบทั้งชุด ทำใน transaction เพื่อไม่ให้ข้อมูลหายครึ่งทาง
    const [, food] = await this.prisma.$transaction([
      this.prisma.foodNutrition.deleteMany({ where: { foodId: id } }),
      this.prisma.food.update({
        where: { id },
        data: {
          ...fields,
          nutrition: nutrition && { create: nutrition },
          ingredients: { deleteMany: {}, create: ingredients },
        },
        include: foodInclude,
      }),
    ]);
    return toFoodResponse(food);
  }

  // Soft Delete: ซ่อนเมนูแต่ไม่ลบแถวจริง ประวัติการสุ่มจึงยังอ้างถึงได้
  async remove(ownerUserId: FoodOwner, id: string) {
    await this.assertOwned(ownerUserId, id);
    await this.prisma.food.update({
      where: { id },
      data: { isActive: false },
    });
  }

  // กติกาความเป็นส่วนตัวอยู่ที่นี่ที่เดียว:
  // Guest เห็นเฉพาะ System Food, ผู้ใช้เห็น System Food + เมนูของตัวเอง
  private visibleTo(
    userId?: string,
    source?: RandomFoodQuery['source'],
  ): Prisma.FoodWhereInput {
    const owners: Prisma.FoodWhereInput[] = [];
    if (source !== 'PERSONAL') owners.push({ ownerUserId: null });
    if (source !== 'SYSTEM' && userId) owners.push({ ownerUserId: userId });

    // OR ที่ว่างเปล่า = ไม่พบอะไรเลย (เช่น Guest ขอเมนูส่วนตัว)
    return { isActive: true, OR: owners };
  }

  private async pickRandom(where: Prisma.FoodWhereInput) {
    const count = await this.prisma.food.count({ where });
    if (count === 0) return null;

    return this.prisma.food.findFirst({
      where,
      skip: Math.floor(Math.random() * count),
      orderBy: { id: 'asc' },
      include: foodInclude,
    });
  }

  // ตอบ 404 แม้เมนูมีอยู่จริงแต่เป็นของคนอื่น เพื่อไม่บอกใบ้ว่ามีเมนูนั้น
  private async assertOwned(ownerUserId: FoodOwner, id: string) {
    const food = await this.prisma.food.findFirst({
      where: { id, ownerUserId, isActive: true },
      select: { id: true },
    });
    if (!food) throw new NotFoundException('ไม่พบเมนูนี้');
  }

  private async prepare(ownerUserId: FoodOwner, dto: SaveFoodDto) {
    const { nutrition: _, ingredients, ...fields } = dto;

    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) throw new BadRequestException('ไม่พบหมวดที่เลือก');

    return {
      fields,
      ingredients,
      nutrition: await this.resolveNutrition(ownerUserId, dto),
    };
  }

  private async resolveNutrition(
    ownerUserId: FoodOwner,
    { nutrition, ingredients }: SaveFoodDto,
  ) {
    if (ingredients.length) return this.nutritionFromIngredients(ingredients);
    if (!nutrition) return undefined;

    return {
      ...nutrition,
      calculationMethod: ownerUserId
        ? ('MANUAL' as const)
        : ('SYSTEM' as const),
    };
  }

  private async nutritionFromIngredients(items: SaveFoodDto['ingredients']) {
    const found = await this.prisma.ingredient.findMany({
      where: { id: { in: items.map((item) => item.ingredientId) } },
    });
    const byId = new Map(
      found.map((ingredient) => [ingredient.id, ingredient]),
    );

    const amounts = items.map(({ ingredientId, quantity }) => {
      const ingredient = byId.get(ingredientId);
      if (!ingredient) throw new BadRequestException('ไม่พบวัตถุดิบที่เลือก');
      return { ingredient, quantity };
    });

    return {
      ...calculateNutrition(amounts),
      calculationMethod: 'INGREDIENT' as const,
    };
  }
}
