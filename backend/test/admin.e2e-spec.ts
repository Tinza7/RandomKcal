import { createTestApp, TestApp } from './test-app.js';

type TestUser = Awaited<ReturnType<TestApp['registerUser']>>;

const CATEGORY = 'หมวดทดสอบ e2e';

describe('Admin (e2e)', () => {
  let app: TestApp;
  let admin: TestUser;
  let user: TestUser;

  const cleanUp = async () => {
    await app.prisma.food.deleteMany({
      where: { category: { name: { startsWith: CATEGORY } } },
    });
    await app.prisma.category.deleteMany({
      where: { name: { startsWith: CATEGORY } },
    });
  };

  beforeAll(async () => {
    app = await createTestApp();
    await cleanUp();
    admin = await app.registerUser('แอดมิน');
    user = await app.registerUser('ผู้ใช้ทั่วไป');
    await app.prisma.user.update({
      where: { id: admin.id },
      data: { role: 'ADMIN' },
    });
  });
  afterAll(async () => {
    await cleanUp();
    await app.close();
  });

  it('is closed to guests and normal users', async () => {
    await app.http().get('/admin/foods').expect(401);
    await app.http().get('/admin/foods').set(user.auth).expect(403);
    await app
      .http()
      .post('/admin/categories')
      .set(user.auth)
      .send({ name: CATEGORY })
      .expect(403);
  });

  it('manages a category and a system food from start to finish', async () => {
    const api = {
      post: (path: string, body: object) =>
        app.http().post(path).set(admin.auth).send(body),
      put: (path: string, body: object) =>
        app.http().put(path).set(admin.auth).send(body),
      delete: (path: string) => app.http().delete(path).set(admin.auth),
    };

    const { body: category } = await api
      .post('/admin/categories', { name: CATEGORY })
      .expect(201);
    await api.post('/admin/categories', { name: CATEGORY }).expect(409);
    await api
      .put(`/admin/categories/${category.id}`, { name: `${CATEGORY} 2` })
      .expect(200);

    const { body: food } = await api
      .post('/admin/foods', {
        name: 'เมนูระบบใหม่',
        categoryId: category.id,
        nutrition: { calories: 300, sourceName: 'ฉลาก' },
      })
      .expect(201);
    expect(food).toMatchObject({
      sourceType: 'SYSTEM',
      nutrition: { calculationMethod: 'SYSTEM', sourceName: 'ฉลาก' },
    });

    const { body: drawn } = await app
      .http()
      .get(`/foods/random?categoryId=${category.id}`)
      .expect(200);
    expect(drawn.id).toBe(food.id);

    await api.delete(`/admin/categories/${category.id}`).expect(409);
    await api.delete(`/admin/foods/${food.id}`).expect(204);
    await app.http().get(`/foods/${food.id}`).expect(404);
    await api.delete('/admin/categories/nope').expect(404);
  });

  it("cannot touch a user's personal food", async () => {
    const { body: categories } = await app.http().get('/categories');
    const { body: food } = await app
      .http()
      .post('/foods')
      .set(user.auth)
      .send({ name: 'เมนูลับ', categoryId: categories[0].id })
      .expect(201);

    const { body: list } = await app
      .http()
      .get('/admin/foods')
      .set(admin.auth)
      .expect(200);
    expect(list.map((f: { id: string }) => f.id)).not.toContain(food.id);
    await app
      .http()
      .delete(`/admin/foods/${food.id}`)
      .set(admin.auth)
      .expect(404);
    await app.http().get(`/foods/${food.id}`).set(admin.auth).expect(404);
  });
});
