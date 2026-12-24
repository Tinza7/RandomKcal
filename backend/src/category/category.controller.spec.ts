import { Test, TestingModule } from '@nestjs/testing';
import { CategoryController } from './category.controller.js';
import { CategoryService } from './category.service.js';

describe('CategoryController', () => {
  let controller: CategoryController;
  const service = { findAll: vi.fn() };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoryController],
      providers: [{ provide: CategoryService, useValue: service }],
    }).compile();

    controller = module.get<CategoryController>(CategoryController);
  });

  it('returns the categories from the service', async () => {
    const categories = [{ id: 'c1', name: 'ก๋วยเตี๋ยว' }];
    service.findAll.mockResolvedValue(categories);

    expect(await controller.findAll()).toEqual(categories);
  });
});
