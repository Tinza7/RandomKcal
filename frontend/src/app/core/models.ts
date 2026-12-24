export interface User {
  id: string;
  email: string;
  displayName: string;
  role: 'USER' | 'ADMIN';
}

export interface Category {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
}

export type FoodSource = 'SYSTEM' | 'PERSONAL';

export interface Nutrition {
  calories: number;
  protein: number | null;
  carbohydrates: number | null;
  fat: number | null;
  calculationMethod: 'SYSTEM' | 'MANUAL' | 'INGREDIENT';
  sourceName: string | null;
  sourceUrl: string | null;
}

export interface Food {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  preparationTime: number | null;
  servingSize: string | null;
  sourceType: FoodSource;
  category: { id: string; name: string };
  nutrition: Nutrition | null;
  ingredients: { ingredientId: string; name: string; quantity: number; unit: string }[];
}

export interface Ingredient {
  id: string;
  name: string;
  caloriesPer100g: number;
}

export interface HistoryItem {
  id: string;
  createdAt: string;
  sourceType: FoodSource;
  categoryFilter: string | null;
  caloriesFilter: number | null;
  food: { id: string; name: string; calories: number | null; isActive: boolean };
}

export interface RandomFilters {
  categoryId?: string;
  maxCalories?: number;
  source?: FoodSource;
  excludeId?: string;
}

// mine = เมนูส่วนตัว, system = เมนูระบบ (เฉพาะแอดมิน)
export type FoodScope = 'mine' | 'system';

// ข้อมูลที่ส่งตอนสร้าง/แก้ไขเมนู ถ้ามี ingredients ระบบจะคำนวณแคลอรี่ให้
export interface SaveFood {
  name: string;
  categoryId: string;
  description: string | null;
  imageUrl: string | null;
  preparationTime: number | null;
  servingSize: string | null;
  nutrition: Omit<Nutrition, 'calculationMethod'> | null;
  ingredients: { ingredientId: string; quantity: number }[];
}
