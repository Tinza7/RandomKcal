import { z } from 'zod';

// ช่องที่ไม่บังคับ: ไม่ส่งมา = null เพื่อให้ตอนแก้ไขเมนูล้างค่าเดิมออกได้
const optional = <T extends z.ZodType>(schema: T) =>
  schema.nullish().transform((value) => value ?? null);

const optionalText = (max: number) =>
  optional(z.string().trim().max(max)).transform((value) => value || null);

const optionalUrl = optional(
  z
    .url({
      protocol: /^https?$/,
      error: 'ลิงก์ต้องขึ้นต้นด้วย http:// หรือ https://',
    })
    .max(2000),
);

const amount = z.number().min(0).max(10_000);

export const randomFoodSchema = z.object({
  categoryId: z.string().optional(),
  maxCalories: z.coerce.number().int().min(1).max(10_000).optional(),
  source: z.enum(['SYSTEM', 'PERSONAL']).optional(),
  // เมนูที่เพิ่งสุ่มได้ ส่งมาเพื่อไม่ให้ได้ซ้ำติดกัน
  excludeId: z.string().optional(),
});
export type RandomFoodQuery = z.infer<typeof randomFoodSchema>;

export const saveFoodSchema = z
  .object({
    name: z.string().trim().min(1, 'กรุณากรอกชื่อเมนู').max(100),
    description: optionalText(1000),
    imageUrl: optionalUrl,
    preparationTime: optional(z.number().int().min(1).max(1440)),
    servingSize: optionalText(100),
    categoryId: z.string().min(1, 'กรุณาเลือกหมวด'),

    // แคลอรี่เลือกได้ทางเดียว: กรอกตัวเลขเอง หรือให้คำนวณจากวัตถุดิบ
    nutrition: z
      .object({
        calories: amount,
        protein: optional(amount),
        carbohydrates: optional(amount),
        fat: optional(amount),
        sourceName: optionalText(200),
        sourceUrl: optionalUrl,
      })
      .nullish(),
    ingredients: z
      .array(
        z.object({
          ingredientId: z.string().min(1),
          quantity: z.number().positive().max(10_000),
        }),
      )
      .max(50)
      .default([]),
  })
  .refine((food) => !food.nutrition || food.ingredients.length === 0, {
    path: ['nutrition'],
    error: 'เลือกกรอกแคลอรี่เอง หรือคำนวณจากวัตถุดิบ อย่างใดอย่างหนึ่ง',
  })
  .refine(
    ({ ingredients }) =>
      new Set(ingredients.map((i) => i.ingredientId)).size ===
      ingredients.length,
    { path: ['ingredients'], error: 'มีวัตถุดิบซ้ำกัน' },
  );
export type SaveFoodDto = z.infer<typeof saveFoodSchema>;
