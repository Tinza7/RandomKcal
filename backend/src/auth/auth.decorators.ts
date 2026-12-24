import {
  createParamDecorator,
  ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import type { User } from '../generated/prisma/client.js';

export type AuthUser = Pick<User, 'id' | 'email' | 'displayName' | 'role'>;

export const IS_PUBLIC = 'isPublic';
export const IS_ADMIN_ONLY = 'isAdminOnly';

// เรียกได้โดยไม่ต้องล็อกอิน (ทุก route ที่ไม่มี @Public() ต้องล็อกอินเสมอ)
export const Public = () => SetMetadata(IS_PUBLIC, true);

// เรียกได้เฉพาะผู้ใช้ที่ role = ADMIN
export const AdminOnly = () => SetMetadata(IS_ADMIN_ONLY, true);

// ผู้ใช้ที่ล็อกอินอยู่ (เป็น undefined ถ้าเป็น Guest ใน route ที่ @Public())
export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<{ user?: AuthUser }>().user,
);
