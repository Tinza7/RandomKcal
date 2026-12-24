import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse, httpResource } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { API_URL, errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { FoodApiService } from '../../core/food-api.service';
import { HistoryService } from '../../core/history.service';
import { Category, Food, FoodSource } from '../../core/models';
import { FavoriteButton } from '../../shared/favorite-button';

@Component({
  selector: 'app-home',
  imports: [FormsModule, RouterLink, DecimalPipe, FavoriteButton],
  templateUrl: './home.html',
  styleUrl: './home.scss',
})
export class Home {
  private api = inject(FoodApiService);
  private history = inject(HistoryService);
  protected auth = inject(AuthService);

  protected categories = httpResource<Category[]>(() => `${API_URL}/categories`);

  // เงื่อนไขการสุ่ม ('' และ null = ไม่กำหนด)
  protected categoryId = signal('');
  protected maxCalories = signal<number | null>(null);
  protected source = signal<FoodSource | ''>('');

  protected food = signal<Food | null>(null);
  protected loading = signal(false);
  protected error = signal('');
  protected recent = computed(() => this.history.items().slice(0, 5));

  protected draw() {
    this.loading.set(true);
    this.error.set('');

    this.api
      .getRandomFood({
        ...(this.categoryId() && { categoryId: this.categoryId() }),
        ...(this.maxCalories() && { maxCalories: this.maxCalories()! }),
        ...(this.source() && { source: this.source() as FoodSource }),
        ...(this.food() && { excludeId: this.food()!.id }),
      })
      .subscribe({
        next: (food) => {
          this.food.set(food);
          this.loading.set(false);
          this.history.record(food, {
            categoryFilter: this.categoryId() ? food.category.name : null,
            caloriesFilter: this.maxCalories(),
          });
        },
        error: (error: unknown) => {
          const notFound = error instanceof HttpErrorResponse && error.status === 404;
          this.food.set(null);
          this.error.set(
            notFound
              ? 'ไม่มีเมนูที่ตรงเงื่อนไขนี้ ลองเปลี่ยนหมวดหรือเพิ่มจำนวน kcal'
              : errorMessage(error),
          );
          this.loading.set(false);
        },
      });
  }
}
