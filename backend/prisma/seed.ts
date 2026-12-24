import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { calculateNutrition } from '../src/nutrition/calculate-nutrition.js';
import { categories, ingredients } from './seed-data.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// รันซ้ำได้: ถ้ามีข้อมูลอยู่แล้วจะอัปเดต ไม่ลบทิ้ง เพราะเมนูอาจถูกอ้างอิงในประวัติการสุ่ม
async function main() {
  for (const data of ingredients) {
    await prisma.ingredient.upsert({
      where: { name: data.name },
      update: data,
      create: data,
    });
  }
  const ingredientByName = new Map(
    (await prisma.ingredient.findMany()).map((i) => [i.name, i]),
  );

  for (const { name, foods } of categories) {
    const category = await prisma.category.upsert({
      where: { name },
      update: {},
      create: { name },
    });

    for (const { nutrition, recipe = {}, ...food } of foods) {
      const items = Object.entries(recipe).map(([ingredientName, quantity]) => {
        const ingredient = ingredientByName.get(ingredientName);
        if (!ingredient) throw new Error(`ไม่พบวัตถุดิบ: ${ingredientName}`);
        return { quantity, ingredient };
      });

      const nutritionData = nutrition
        ? { ...nutrition, calculationMethod: 'SYSTEM' as const }
        : {
            ...calculateNutrition(items),
            calculationMethod: 'INGREDIENT' as const,
          };
      const recipeData = items.map(({ quantity, ingredient }) => ({
        quantity,
        ingredientId: ingredient.id,
      }));

      const data = { ...food, categoryId: category.id };
      const existing = await prisma.food.findFirst({
        where: { name: food.name, ownerUserId: null },
      });

      if (existing) {
        await prisma.food.update({
          where: { id: existing.id },
          data: {
            ...data,
            nutrition: {
              upsert: { create: nutritionData, update: nutritionData },
            },
            ingredients: { deleteMany: {}, create: recipeData },
          },
        });
      } else {
        await prisma.food.create({
          data: {
            ...data,
            nutrition: { create: nutritionData },
            ingredients: { create: recipeData },
          },
        });
      }
    }
  }

  console.log('Seed เสร็จแล้ว');
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
