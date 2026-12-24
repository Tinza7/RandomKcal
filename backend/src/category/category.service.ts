import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SaveCategoryDto } from './category.schema.js';

// รหัส error ของ Prisma -> error ที่ผู้ใช้อ่านเข้าใจ
const KNOWN_ERRORS: Record<string, () => Error> = {
  P2002: () => new ConflictException('มีหมวดชื่อนี้อยู่แล้ว'),
  P2003: () =>
    new ConflictException(
      'ลบไม่ได้ เพราะมีเมนูใช้หมวดนี้อยู่ (นับรวมเมนูส่วนตัวของผู้ใช้และเมนูที่ลบไปแล้ว)',
    ),
  P2025: () => new NotFoundException('ไม่พบหมวดนี้'),
};

@Injectable()
export class CategoryService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }

  create(data: SaveCategoryDto) {
    return this.prisma.category.create({ data }).catch(translateError);
  }

  update(id: string, data: SaveCategoryDto) {
    return this.prisma.category
      .update({ where: { id }, data })
      .catch(translateError);
  }

  async remove(id: string) {
    await this.prisma.category.delete({ where: { id } }).catch(translateError);
  }
}

function translateError(error: unknown): never {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    throw KNOWN_ERRORS[error.code]?.() ?? error;
  }
  throw error;
}
