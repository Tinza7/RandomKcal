import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { FoodService } from './food.service.js';

// ส่วนที่ต้องใช้ Database จริง (ความเป็นส่วนตัว, การกรอง) เทสอยู่ใน test/food.e2e-spec.ts
describe('FoodService.findRandom', () => {
  let service: FoodService;
  const prisma = {
    food: { count: vi.fn(), findFirst: vi.fn() },
    randomHistory: { create: vi.fn() },
  };
  const food = {
    id: 'f1',
    ownerUserId: null,
    category: { id: 'c1', name: 'ก๋วยเตี๋ยว' },
    nutrition: null,
    ingredients: [],
  };

  beforeEach(async () => {
    vi.resetAllMocks();
    prisma.food.findFirst.mockResolvedValue(food);
    const module: TestingModule = await Test.createTestingModule({
      providers: [FoodService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<FoodService>(FoodService);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it.each([
    [0, 0],
    [0.5, 2],
    [0.999, 3],
  ])('random value %f skips %i of 4 foods', async (random, skip) => {
    vi.spyOn(Math, 'random').mockReturnValue(random);
    prisma.food.count.mockResolvedValue(4);

    await service.findRandom({});

    expect(prisma.food.findFirst).toHaveBeenCalledWith(
      expect.objectContaining({ skip }),
    );
  });

  it('allows a repeat when the excluded food is the only match', async () => {
    prisma.food.count.mockResolvedValueOnce(0).mockResolvedValueOnce(1);

    const result = await service.findRandom({ excludeId: 'f1' });

    expect(result.id).toBe('f1');
  });

  it('does not save history for guests', async () => {
    prisma.food.count.mockResolvedValue(1);

    await service.findRandom({});

    expect(prisma.randomHistory.create).not.toHaveBeenCalled();
  });

  it('throws 404 when nothing matches', async () => {
    prisma.food.count.mockResolvedValue(0);

    await expect(service.findRandom({})).rejects.toThrow(NotFoundException);
  });
});
