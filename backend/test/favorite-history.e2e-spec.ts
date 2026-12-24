import { createTestApp, TestApp } from './test-app.js';

type TestUser = Awaited<ReturnType<TestApp['registerUser']>>;

describe('Favorites and random history (e2e)', () => {
  let app: TestApp;
  let user: TestUser;
  let other: TestUser;

  beforeAll(async () => {
    app = await createTestApp();
    user = await app.registerUser();
    other = await app.registerUser();
  });
  afterAll(() => app.close());

  const createFood = async (owner: TestUser, name: string) => {
    const { body: categories } = await app.http().get('/categories');
    const { body } = await app
      .http()
      .post('/foods')
      .set(owner.auth)
      .send({ name, categoryId: categories[0].id })
      .expect(201);
    return body.id as string;
  };

  it('needs a signed-in user', async () => {
    await app.http().get('/favorites').expect(401);
    await app.http().get('/random-history').expect(401);
  });

  it('adds once, lists and removes a favorite', async () => {
    const { body: food } = await app.http().get('/foods/random');
    const path = `/favorites/${food.id}`;

    await app.http().put(path).set(user.auth).expect(204);
    await app.http().put(path).set(user.auth).expect(204);

    const list = await app.http().get('/favorites').set(user.auth);
    expect(list.body.map((f: { id: string }) => f.id)).toEqual([food.id]);
    const otherList = await app.http().get('/favorites').set(other.auth);
    expect(otherList.body).toEqual([]);

    await app.http().delete(path).set(user.auth).expect(204);
    const after = await app.http().get('/favorites').set(user.auth);
    expect(after.body).toEqual([]);
  });

  it("cannot favorite someone else's personal food", async () => {
    const id = await createFood(other, 'เมนูลับ');
    await app.http().put(`/favorites/${id}`).set(user.auth).expect(404);
  });

  it('records each draw with its filters, and keeps it after the food is deleted', async () => {
    const id = await createFood(user, 'แกงส้มยาย');
    await app
      .http()
      .get('/foods/random?source=PERSONAL')
      .set(user.auth)
      .expect(200);
    await app
      .http()
      .get('/foods/random?source=SYSTEM&maxCalories=500')
      .set(user.auth)
      .expect(200);
    await app.http().delete(`/foods/${id}`).set(user.auth).expect(204);

    const { body } = await app
      .http()
      .get('/random-history')
      .set(user.auth)
      .expect(200);

    expect(body).toHaveLength(2);
    expect(body[0]).toMatchObject({
      sourceType: 'SYSTEM',
      caloriesFilter: 500,
    });
    expect(body[1]).toMatchObject({
      sourceType: 'PERSONAL',
      caloriesFilter: null,
      food: { id, name: 'แกงส้มยาย', isActive: false },
    });

    const otherHistory = await app
      .http()
      .get('/random-history')
      .set(other.auth);
    expect(otherHistory.body).toEqual([]);
  });
});
