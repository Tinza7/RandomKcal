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

  it('passes categoryId to the service', async () => {
    const food = { id: 'f1', name: 'ผัดซีอิ๊วไก่' };
    service.findRandom.mockResolvedValue(food);

    expect(await controller.findRandom('c1')).toEqual(food);
    expect(service.findRandom).toHaveBeenCalledWith('c1');
  });
});
