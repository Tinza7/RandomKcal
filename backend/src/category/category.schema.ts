import { z } from 'zod';

export const saveCategorySchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกชื่อหมวด')
    .max(50, 'ชื่อหมวดยาวได้ไม่เกิน 50 ตัวอักษร'),
});
export type SaveCategoryDto = z.infer<typeof saveCategorySchema>;
