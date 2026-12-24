import bcrypt from 'bcryptjs';
import { z } from 'zod';

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email('รูปแบบอีเมลไม่ถูกต้อง'));

export const registerSchema = z.object({
  email,
  displayName: z
    .string()
    .trim()
    .min(1, 'กรุณากรอกชื่อที่แสดง')
    .max(50, 'ชื่อที่แสดงยาวได้ไม่เกิน 50 ตัวอักษร'),
  password: z
    .string()
    .min(8, 'รหัสผ่านต้องยาวอย่างน้อย 8 ตัวอักษร')
    // bcrypt อ่านแค่ 72 ไบต์แรก ถ้ายาวกว่านั้นส่วนเกินจะไม่มีผล จึงไม่รับตั้งแต่ต้น
    .refine((value) => !bcrypt.truncates(value), 'รหัสผ่านยาวเกินไป'),
});
export type RegisterDto = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'กรุณากรอกรหัสผ่าน'),
});
export type LoginDto = z.infer<typeof loginSchema>;
