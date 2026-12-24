import { Test, TestingModule } from '@nestjs/testing';
import { FoodController } from './food.controller.js';
import { FoodService } from './food.service.js';

describe('FoodController', () => {
  let controller: FoodController;
  const service = { findRandom: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FoodController],
      providers: [{ provide: FoodService, useValue: service }],
    }).compile();

    controller = module.get<FoodController>(FoodController);
  });

  it('passes the filters and the signed-in user to the service', async () => {
    const food = { id: 'f1', name: 'ผัดซีอิ๊วไก่' };
    service.findRandom.mockResolvedValue(food);
    const query = { categoryId: 'c1', maxCalories: 500 };
    const user = {
      id: 'u1',
      email: 'a@b.c',
      displayName: 'a',
      role: 'USER' as const,
    };

    expect(await controller.findRandom(query, user)).toEqual(food);
    expect(service.findRandom).toHaveBeenCalledWith(query, 'u1');
  });

  it('treats a missing user as a guest', async () => {
    await controller.findRandom({});

    expect(service.findRandom).toHaveBeenCalledWith({}, undefined);
  });
});
