import { Controller, Get } from '@nestjs/common';
import { Public } from '../auth/auth.decorators.js';
import { CategoryService } from './category.service.js';

@Controller('categories')
export class CategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Public()
  @Get()
  findAll() {
    return this.categoryService.findAll();
  }
}
