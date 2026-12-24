import { DecimalPipe } from '@angular/common';
import { HttpClient, httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Observable } from 'rxjs';
import { API_URL, errorMessage } from '../../core/api';
import { FoodApiService } from '../../core/food-api.service';
import { Category, Food } from '../../core/models';

@Component({
  selector: 'app-admin',
  imports: [DecimalPipe, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrl: './admin.scss',
})
export class Admin {
  private http = inject(HttpClient);
  private api = inject(FoodApiService);
  private categoryUrl = `${API_URL}/admin/categories`;

  protected foods = httpResource<Food[]>(() => `${API_URL}/admin/foods`);
  protected categories = httpResource<Category[]>(() => `${API_URL}/categories`);
  protected newCategory = signal('');
  protected error = signal('');
  protected errorMessage = errorMessage;

  protected addCategory() {
    this.run(this.http.post(this.categoryUrl, { name: this.newCategory() }), () =>
      this.newCategory.set(''),
    );
  }

  protected renameCategory(category: Category) {
    const name = prompt('ชื่อหมวดใหม่', category.name);
    if (name === null || name === category.name) return;
    this.run(this.http.put(`${this.categoryUrl}/${category.id}`, { name }));
  }

  protected removeCategory(category: Category) {
    if (!confirm(`ลบหมวด "${category.name}"?`)) return;
    this.run(this.http.delete(`${this.categoryUrl}/${category.id}`));
  }

  protected removeFood(food: Food) {
    if (!confirm(`ลบ "${food.name}" ออกจากเมนูระบบ? ผู้ใช้ทุกคนจะไม่เห็นเมนูนี้อีก`)) return;
    this.run(this.api.remove('system', food.id));
  }

  // ส่งคำสั่ง แล้วโหลดรายการใหม่เมื่อสำเร็จ หรือแสดง error เมื่อไม่สำเร็จ
  private run(request: Observable<unknown>, onSuccess?: () => void) {
    this.error.set('');
    request.subscribe({
      next: () => {
        onSuccess?.();
        this.categories.reload();
        this.foods.reload();
      },
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }
}
