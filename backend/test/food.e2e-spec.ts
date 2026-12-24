import { createTestApp, TestApp } from './test-app.js';

type TestUser = Awaited<ReturnType<TestApp['registerUser']>>;

describe('Foods (e2e)', () => {
  let app: TestApp;
  let owner: TestUser;
  let other: TestUser;
  let categoryId: string;

  beforeAll(async () => {
    app = await createTestApp();
    owner = await app.registerUser('เจ้าของ');
    other = await app.registerUser('คนอื่น');
    const { body } = await app.http().get('/categories').expect(200);
    categoryId = body[0].id;
  });
  afterAll(() => app.close());

  const createFood = async (user: TestUser, extra: object = {}) => {
    const { body } = await app
      .http()
      .post('/foods')
      .set(user.auth)
      .send({ name: 'ข้าวไข่เจียวแม่', categoryId, ...extra })
      .expect(201);
    return body;
  };

  describe('random', () => {
    it('gives guests system foods with numeric calories', async () => {
      const { body } = await app.http().get('/foods/random').expect(200);

      expect(body.sourceType).toBe('SYSTEM');
      expect(body.nutrition.calories).toEqual(expect.any(Number));
      expect(body).not.toHaveProperty('ownerUserId');
    });

    it('respects category and calorie limit together', async () => {
      const { body: categories } = await app.http().get('/categories');
      const noodles = categories.find(
        (c: { name: string }) => c.name === 'ก๋วยเตี๋ยว',
      );

      for (let i = 0; i < 10; i++) {
        const { body } = await app
          .http()
          .get('/foods/random')
          .query({ categoryId: noodles.id, maxCalories: 400 })
          .expect(200);
        expect(body.category.id).toBe(noodles.id);
        expect(body.nutrition.calories).toBeLessThanOrEqual(400);
      }
    });

    it('does not repeat the food that was just shown', async () => {
      let previous = '';
      for (let i = 0; i < 15; i++) {
        const { body } = await app
          .http()
          .get('/foods/random')
          .query({ excludeId: previous });
        expect(body.id).not.toBe(previous);
        previous = body.id;
      }
    });

    it('returns 404 when nothing matches and 400 for a bad limit', async () => {
      await app.http().get('/foods/random?maxCalories=1').expect(404);
      await app.http().get('/foods/random?maxCalories=abc').expect(400);
      await app.http().get('/foods/random?source=PERSONAL').expect(404);
    });

    it('only the owner can draw a personal food', async () => {
      const food = await createFood(owner);
      const drawPersonal = (user: TestUser) =>
        app.http().get('/foods/random?source=PERSONAL').set(user.auth);

      const { body } = await drawPersonal(owner).expect(200);
      expect(body.id).toBe(food.id);
      expect(body.sourceType).toBe('PERSONAL');
      await drawPersonal(other).expect(404);
    });
  });

  describe('personal foods', () => {
    it('hides them from guests and other users', async () => {
      const food = await createFood(owner);

      await app.http().get(`/foods/${food.id}`).set(owner.auth).expect(200);
      await app.http().get(`/foods/${food.id}`).set(other.auth).expect(404);
      await app.http().get(`/foods/${food.id}`).expect(404);

      const mine = await app.http().get('/foods/mine').set(other.auth);
      expect(mine.body).toEqual([]);
    });

    it('lets only the owner edit and delete', async () => {
      const food = await createFood(owner);
      const change = { name: 'แก้แล้ว', categoryId };

      await app.http().put(`/foods/${food.id}`).send(change).expect(401);
      await app
        .http()
        .put(`/foods/${food.id}`)
        .set(other.auth)
        .send(change)
        .expect(404);
      await app.http().delete(`/foods/${food.id}`).set(other.auth).expect(404);

      const { body } = await app
        .http()
        .put(`/foods/${food.id}`)
        .set(owner.auth)
        .send(change)
        .expect(200);
      expect(body.name).toBe('แก้แล้ว');
    });

    it('does not let users edit or delete system foods', async () => {
      const { body: food } = await app.http().get('/foods/random');

      await app
        .http()
        .put(`/foods/${food.id}`)
        .set(owner.auth)
        .send({ name: 'x', categoryId })
        .expect(404);
      await app.http().delete(`/foods/${food.id}`).set(owner.auth).expect(404);
    });

    it('soft deletes', async () => {
      const food = await createFood(owner);

      await app.http().delete(`/foods/${food.id}`).set(owner.auth).expect(204);
      await app.http().get(`/foods/${food.id}`).set(owner.auth).expect(404);

      const row = await app.prisma.food.findUnique({ where: { id: food.id } });
      expect(row?.isActive).toBe(false);
    });
  });

  describe('calories', () => {
    it('stores numbers typed by the user as MANUAL', async () => {
      const food = await createFood(owner, {
        nutrition: { calories: 445.5, protein: 15 },
      });

      expect(food.nutrition).toMatchObject({
        calories: 445.5,
        protein: 15,
        fat: null,
        calculationMethod: 'MANUAL',
      });
    });

    it('calculates from ingredients, then can switch back to none', async () => {
      const { body: ingredients } = await app
        .http()
        .get('/ingredients')
        .set(owner.auth)
        .expect(200);
      const id = (name: string) =>
        ingredients.find((i: { name: string }) => i.name === name).id;

      const food = await createFood(owner, {
        ingredients: [
          { ingredientId: id('ข้าวสวย'), quantity: 200 },
          { ingredientId: id('ไข่ไก่'), quantity: 50 },
        ],
      });
      expect(food.nutrition).toMatchObject({
        calories: 331.5,
        calculationMethod: 'INGREDIENT',
      });
      expect(food.ingredients).toHaveLength(2);

      const { body: cleared } = await app
        .http()
        .put(`/foods/${food.id}`)
        .set(owner.auth)
        .send({ name: food.name, categoryId })
        .expect(200);
      expect(cleared.nutrition).toBeNull();
      expect(cleared.ingredients).toEqual([]);
    });

    it.each([
      ['no name', { name: ' ' }],
      ['negative calories', { nutrition: { calories: -1 } }],
      ['javascript: image link', { imageUrl: 'javascript:alert(1)' }],
      ['unknown category', { categoryId: 'nope' }],
      [
        'unknown ingredient',
        { ingredients: [{ ingredientId: 'nope', quantity: 1 }] },
      ],
      [
        'both ways at once',
        {
          nutrition: { calories: 1 },
          ingredients: [{ ingredientId: 'nope', quantity: 1 }],
        },
      ],
    ])('rejects %s', async (_name, extra) => {
      await app
        .http()
        .post('/foods')
        .set(owner.auth)
        .send({ name: 'x', categoryId, ...extra })
        .expect(400);
    });
  });
});
