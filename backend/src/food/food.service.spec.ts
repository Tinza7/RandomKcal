import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { FoodService } from './food.service.js';

describe('FoodService', () => {
  let service: FoodService;
  const prisma = { food: { count: vi.fn(), findFirst: vi.fn() } };

  beforeEach(async () => {
    vi.resetAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [FoodService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<FoodService>(FoodService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('only picks active system foods', async () => {
    prisma.food.count.mockResolvedValue(1);

    await service.findRandom();

    expect(prisma.food.count).toHaveBeenCalledWith({
      where: { isActive: true, ownerUserId: null },
    });
  });

  it('filters by category when categoryId is given', async () => {
    prisma.food.count.mockResolvedValue(1);

    await service.findRandom('c1');

    expect(prisma.food.count).toHaveBeenCalledWith({
      where: { isActive: true, ownerUserId: null, categoryId: 'c1' },
    });
  });

  it.each([
    [0, 0],
    [0.5, 2],
    [0.999, 3],
  ])('random value %f skips %i of 4 foods', async (random, skip) => {
    vi.spyOn(Math, 'random').mockReturnValue(random);
    prisma.food.count.mockResolvedValue(4);

    await service.findRandom();

    expect(prisma.food.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ skip }),
    );
  });

  it('throws 404 when nothing matches', async () => {
    prisma.food.count.mockResolvedValue(0);

    await expect(service.findRandom('empty')).rejects.toThrow(
      NotFoundException,
    );
  });
});
