# RandomKcal (Food Finder)

เว็บสุ่มเมนูอาหาร เลือกหมวดและจำกัดแคลอรี่ได้ ช่วยตัดสินใจว่ามื้อนี้จะกินอะไรดี

| ส่วน | เทคโนโลยี |
|---|---|
| Frontend | Angular 22 |
| Backend | NestJS 12 |
| Database | PostgreSQL + Prisma 7 |

## ใครทำอะไรได้บ้าง

| | Guest | สมาชิก | แอดมิน |
|---|---|---|---|
| สุ่มเมนูระบบ กรองหมวด/แคลอรี่ | ✓ | ✓ | ✓ |
| ประวัติการสุ่ม | เก็บในเบราว์เซอร์ | เก็บในบัญชี | เก็บในบัญชี |
| เมนูส่วนตัว (คนอื่นมองไม่เห็น) และเมนูโปรด | | ✓ | ✓ |
| จัดการหมวดและเมนูระบบ | | | ✓ |

## วิธีรันครั้งแรก

ต้องมี Node.js 22 ขึ้นไป และ PostgreSQL ที่เปิดอยู่

**1. Backend** (เปิด terminal ที่โฟลเดอร์ `backend`)

```bash
npm install
```

คัดลอก `.env.example` เป็น `.env` แล้วแก้ `DATABASE_URL` ให้ตรงกับเครื่อง (ถ้ามี `.env` อยู่แล้วข้ามได้)
จากนั้นสร้าง `JWT_SECRET` ด้วยคำสั่งนี้ ซึ่งจะต่อท้ายลงใน `.env` ให้

```bash
node -e "require('fs').appendFileSync('.env','\nJWT_SECRET='+require('crypto').randomBytes(32).toString('hex')+'\n')"
```

เตรียมฐานข้อมูล แล้วเปิด server

```bash
npx prisma migrate deploy   # สร้าง/อัปเดตตารางตามไฟล์ใน prisma/migrations
npx prisma generate         # สร้างโค้ด Prisma Client จาก schema
npx prisma db seed          # ใส่หมวด เมนู วัตถุดิบ และแคลอรี่ตั้งต้น
npm run start:dev           # http://localhost:3000
```

**2. Frontend** (เปิด terminal อีกหน้าต่างที่โฟลเดอร์ `frontend`)

```bash
npm install
npm start                   # http://localhost:4200
```

**3. ตั้งแอดมิน (ไม่บังคับ)** สมัครสมาชิกผ่านหน้าเว็บก่อน ใส่อีเมลนั้นที่ `ADMIN_EMAIL` ใน `backend/.env` แล้วรัน `npx prisma db seed` อีกครั้ง (รันซ้ำได้ ไม่ทับแคลอรี่ที่แก้ไว้)

## รันเทส

```bash
cd backend
npm test            # unit test ไม่ต้องใช้ Database
npm run test:e2e    # ยิง API จริงกับ Database ใน .env สร้างผู้ใช้ @e2e.test แล้วลบทิ้งเอง

cd ../frontend
npm test
```

## โครงสร้าง

```text
backend/
├── prisma/
│   ├── schema.prisma      โครงสร้างตารางทั้งหมด
│   ├── migrations/        ประวัติการเปลี่ยนตาราง (SQL)
│   ├── seed-data.ts       เมนู วัตถุดิบ และแหล่งอ้างอิงแคลอรี่
│   └── seed.ts            ใส่ข้อมูลตั้งต้นลง Database
├── src/
│   ├── auth/              สมัคร ล็อกอิน ตรวจ JWT
│   │   └── auth.guard.ts  ด่านตรวจของทุก API
│   ├── food/              สุ่มเมนู ดูเมนู จัดการเมนูส่วนตัว
│   ├── nutrition/         รายการวัตถุดิบ และสูตรคำนวณแคลอรี่
│   ├── favorite/          เมนูโปรด
│   ├── random-history/    ประวัติการสุ่ม
│   ├── category/          หมวด
│   └── admin/             API เฉพาะแอดมิน
└── test/                  e2e test

frontend/src/
├── styles.scss            สี ฟอนต์ และสไตล์ที่ใช้ร่วมกันทั้งเว็บ
└── app/
    ├── app.routes.ts      URL ไหนเปิดหน้าไหน
    ├── core/              service ที่คุยกับ Backend และสถานะล็อกอิน
    ├── pages/             หน้าเว็บ แยกโฟลเดอร์ละหน้า
    └── shared/            ชิ้นส่วนที่ใช้หลายหน้า
```

ในแต่ละโฟลเดอร์ของ Backend ไฟล์แบ่งหน้าที่กันแบบนี้

| ไฟล์ | หน้าที่ |
|---|---|
| `*.controller.ts` | รับ request ว่า URL ไหนเรียกฟังก์ชันไหน |
| `*.schema.ts` | กฎตรวจข้อมูลที่ส่งเข้ามา (Zod) |
| `*.service.ts` | กติกาของระบบ และการอ่าน/เขียน Database |
| `*.module.ts` | บอก NestJS ว่ามีชิ้นส่วนอะไรบ้าง |

## API

ส่ง token ด้วย header `Authorization: Bearer <accessToken>`

| Method | Path | ใช้ทำอะไร | ต้องล็อกอิน |
|---|---|---|---|
| POST | `/auth/register`, `/auth/login` | ได้ `accessToken` และข้อมูลผู้ใช้ | |
| GET | `/auth/me` | ผู้ใช้ปัจจุบัน | ✓ |
| GET | `/categories` | หมวดทั้งหมด | |
| GET | `/foods/random` | สุ่ม 1 เมนู กรองด้วย `categoryId`, `maxCalories`, `source`, `excludeId` | |
| GET | `/foods/:id` | รายละเอียดเมนู | เฉพาะเมนูส่วนตัว |
| GET | `/foods/mine` | เมนูส่วนตัวของฉัน | ✓ |
| POST, PUT, DELETE | `/foods`, `/foods/:id` | จัดการเมนูส่วนตัว | ✓ |
| GET | `/ingredients` | วัตถุดิบและ kcal ต่อ 100 กรัม | ✓ |
| GET, PUT, DELETE | `/favorites`, `/favorites/:foodId` | เมนูโปรด | ✓ |
| GET | `/random-history` | 50 ครั้งล่าสุด | ✓ |
| POST, PUT, DELETE | `/admin/categories` | จัดการหมวด | แอดมิน |
| GET, POST, PUT, DELETE | `/admin/foods` | จัดการเมนูระบบ | แอดมิน |

## กติกาสำคัญในโค้ด

- **ความเป็นส่วนตัวของเมนู** อยู่ที่ `visibleTo()` และ `assertOwned()` ใน `food.service.ts` ถ้าเปิดเมนูของคนอื่นจะได้ 404 เหมือนไม่มีเมนูนั้น
- **ทุก API ต้องล็อกอิน** ยกเว้นที่ใส่ `@Public()` ไว้
- **ลบเมนูเป็น Soft Delete** (`isActive = false`) ประวัติการสุ่มจึงยังแสดงชื่อเมนูได้
- **แคลอรี่มี 3 แบบ** `SYSTEM` จากแหล่งอ้างอิง, `MANUAL` ผู้ใช้กรอก, `INGREDIENT` คำนวณจากวัตถุดิบ

ตัวเลขแคลอรี่ทั้งหมดเป็นค่าประมาณต่อหนึ่งหน่วยบริโภค แหล่งที่มาของแต่ละเมนูดูได้ในหน้ารายละเอียด
