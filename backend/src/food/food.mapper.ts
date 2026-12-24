import { Prisma } from '../generated/prisma/client.js';

// ความสัมพันธ์ที่ต้องโหลดมาพร้อมเมนูทุกครั้ง
export const foodInclude = {
  category: true,
  nutrition: true,
  ingredients: { include: { ingredient: true } },
} satisfies Prisma.FoodInclude;

type FoodWithDetails = Prisma.FoodGetPayload<{ include: typeof foodInclude }>;

const toNumber = (value: Prisma.Decimal | null) => value?.toNumber() ?? null;

// แปลงเป็นรูปแบบที่ส่งให้หน้าเว็บ: Decimal เป็นตัวเลข และไม่ส่ง id ของเจ้าของออกไป
export function toFoodResponse(food: FoodWithDetails) {
  const { nutrition } = food;

  return {
    id: food.id,
    name: food.name,
    description: food.description,
    imageUrl: food.imageUrl,
    preparationTime: food.preparationTime,
    servingSize: food.servingSize,
    sourceType: food.ownerUserId ? ('PERSONAL' as const) : ('SYSTEM' as const),
    category: { id: food.category.id, name: food.category.name },
    nutrition: nutrition && {
      calories: nutrition.calories.toNumber(),
      protein: toNumber(nutrition.protein),
      carbohydrates: toNumber(nutrition.carbohydrates),
      fat: toNumber(nutrition.fat),
      calculationMethod: nutrition.calculationMethod,
      sourceName: nutrition.sourceName,
      sourceUrl: nutrition.sourceUrl,
    },
    ingredients: food.ingredients.map(({ ingredient, quantity, unit }) => ({
      ingredientId: ingredient.id,
      name: ingredient.name,
      quantity: quantity.toNumber(),
      unit,
    })),
  };
}

export type FoodResponse = ReturnType<typeof toFoodResponse>;
