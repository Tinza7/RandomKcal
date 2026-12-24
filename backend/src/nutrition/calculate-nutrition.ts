import { Prisma } from '../generated/prisma/client.js';

type DecimalInput = Prisma.Decimal | number;

export interface IngredientAmount {
  quantity: DecimalInput; // กรัม
  ingredient: {
    caloriesPer100g: DecimalInput;
    proteinPer100g: DecimalInput;
    carbohydratesPer100g: DecimalInput;
    fatPer100g: DecimalInput;
  };
}

// รวมสารอาหารของวัตถุดิบทุกตัว: ค่าต่อ 100 กรัม × จำนวนกรัม ÷ 100
export function calculateNutrition(items: IngredientAmount[]) {
  const sum = (key: keyof IngredientAmount['ingredient']) =>
    items
      .reduce(
        (total, item) =>
          total.plus(
            new Prisma.Decimal(item.ingredient[key])
              .times(item.quantity)
              .div(100),
          ),
        new Prisma.Decimal(0),
      )
      .toDecimalPlaces(2);

  return {
    calories: sum('caloriesPer100g'),
    protein: sum('proteinPer100g'),
    carbohydrates: sum('carbohydratesPer100g'),
    fat: sum('fatPer100g'),
  };
}
