import {
  Body,
  Controller,
  Delete,
  HttpCode,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { AdminOnly } from '../auth/auth.decorators.js';
import { saveCategorySchema } from '../category/category.schema.js';
import type { SaveCategoryDto } from '../category/category.schema.js';
import { CategoryService } from '../category/category.service.js';

@AdminOnly()
@Controller('admin/categories')
export class AdminCategoryController {
  constructor(private readonly categoryService: CategoryService) {}

  @Post()
  create(@Body({ schema: saveCategorySchema }) dto: SaveCategoryDto) {
    return this.categoryService.create(dto);
  }

  @Put(':id')
  update(
    @Param('id') id: string,
    @Body({ schema: saveCategorySchema }) dto: SaveCategoryDto,
  ) {
    return this.categoryService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id') id: string) {
    return this.categoryService.remove(id);
  }
}
