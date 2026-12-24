import { HttpErrorResponse } from '@angular/common/http';

// ที่อยู่ของ Backend ถ้าย้ายไปขึ้น server จริงให้แก้ที่นี่ที่เดียว
export const API_URL = 'http://localhost:3000';

// แปลง error จาก API เป็นข้อความที่แสดงให้ผู้ใช้อ่านได้
export function errorMessage(error: unknown): string {
  if (!(error instanceof HttpErrorResponse)) return 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง';
  if (error.status === 0) return 'ติดต่อเซิร์ฟเวอร์ไม่ได้ ตรวจว่า Backend เปิดอยู่ แล้วลองใหม่';

  const message: unknown = error.error?.message;
  // Backend ตอบ error ของฟอร์มเป็นรายการ "ชื่อช่อง: ข้อความ" จึงตัดชื่อช่องออก
  if (Array.isArray(message)) {
    return message.map((text: string) => text.replace(/^[\w.]+: /, '')).join(', ');
  }
  return typeof message === 'string' ? message : 'เกิดข้อผิดพลาด ลองใหม่อีกครั้ง';
}
