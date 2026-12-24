import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { PrismaService } from '../src/prisma/prisma.service.js';

const EMAIL_DOMAIN = '@e2e.test';

// เปิดแอปจริงต่อกับ Database จริง ผู้ใช้ที่เทสสร้างจะถูกลบทิ้งตอน close()
export async function createTestApp() {
  const moduleRef = await Test.createTestingModule({
    imports: [AppModule],
  }).compile();
  const app: INestApplication<App> = moduleRef.createNestApplication();
  await app.init();

  const prisma = app.get(PrismaService);
  const http = () => request(app.getHttpServer());

  return {
    prisma,
    http,

    async registerUser(displayName = 'ผู้ใช้ทดสอบ') {
      const email = `${randomUUID()}${EMAIL_DOMAIN}`;
      const password = 'password-1234';
      const { body } = await http()
        .post('/auth/register')
        .send({ email, password, displayName })
        .expect(201);

      return {
        id: body.user.id as string,
        email,
        password,
        auth: { Authorization: `Bearer ${body.accessToken}` },
      };
    },

    async close() {
      await prisma.user.deleteMany({
        where: { email: { endsWith: EMAIL_DOMAIN } },
      });
      await app.close();
    },
  };
}

export type TestApp = Awaited<ReturnType<typeof createTestApp>>;
