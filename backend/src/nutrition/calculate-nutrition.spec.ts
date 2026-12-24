import { calculateNutrition } from './calculate-nutrition.js';

const rice = {
  caloriesPer100g: 130,
  proteinPer100g: 2.69,
  carbohydratesPer100g: 28.17,
  fatPer100g: 0.28,
};
const egg = {
  caloriesPer100g: 143,
  proteinPer100g: 12.56,
  carbohydratesPer100g: 0.72,
  fatPer100g: 9.51,
};

describe('calculateNutrition', () => {
  it('adds up every ingredient by weight', () => {
    const result = calculateNutrition([
      { quantity: 200, ingredient: rice },
      { quantity: 50, ingredient: egg },
    ]);

    expect(result.calories.toNumber()).toBe(331.5);
    expect(result.protein.toNumber()).toBe(11.66);
    expect(result.carbohydrates.toNumber()).toBe(56.7);
    expect(result.fat.toNumber()).toBe(5.32);
  });

  it('returns zero when there are no ingredients', () => {
    expect(calculateNutrition([]).calories.toNumber()).toBe(0);
  });
});
