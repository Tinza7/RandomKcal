import { Controller, Delete, Get, HttpCode, Param, Put } from '@nestjs/common';
import { CurrentUser } from '../auth/auth.decorators.js';
import type { AuthUser } from '../auth/auth.decorators.js';
import { FavoriteService } from './favorite.service.js';

@Controller('favorites')
export class FavoriteController {
  constructor(private readonly favoriteService: FavoriteService) {}

  @Get()
  findAll(@CurrentUser() user: AuthUser) {
    return this.favoriteService.findAll(user.id);
  }

  @Put(':foodId')
  @HttpCode(204)
  add(@CurrentUser() user: AuthUser, @Param('foodId') foodId: string) {
    return this.favoriteService.add(user.id, foodId);
  }

  @Delete(':foodId')
  @HttpCode(204)
  remove(@CurrentUser() user: AuthUser, @Param('foodId') foodId: string) {
    return this.favoriteService.remove(user.id, foodId);
  }
}
