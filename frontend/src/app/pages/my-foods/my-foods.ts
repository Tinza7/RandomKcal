import { DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_URL, errorMessage } from '../../core/api';
import { FoodApiService } from '../../core/food-api.service';
import { Food } from '../../core/models';

@Component({
  selector: 'app-my-foods',
  imports: [DecimalPipe, RouterLink],
  template: `
    <h1>เมนูของฉัน</h1>
    <p class="intro">มีแค่คุณที่เห็นและสุ่มเจอเมนูเหล่านี้</p>
    <p class="intro"><a class="button primary" routerLink="/my-foods/new">เพิ่มเมนู</a></p>

    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    }

    @if (foods.error()) {
      <p class="error" role="alert">{{ errorMessage(foods.error()) }}</p>
    } @else if (foods.hasValue()) {
      <section class="slip list">
        <ul class="orders">
          @for (food of foods.value(); track food.id) {
            <li>
              <a class="dish" [routerLink]="['/foods', food.id]">{{ food.name }}</a>
              <span class="kcal">{{ food.nutrition?.calories | number: '1.0-0' }}</span>
              <span class="note actions">
                {{ food.category.name }}
                <a [routerLink]="['/my-foods', food.id, 'edit']">แก้ไข</a>
                <button type="button" class="link" (click)="remove(food)">ลบ</button>
              </span>
            </li>
          } @empty {
            <li><span>ยังไม่มีเมนู เพิ่มเมนูที่ทำกินบ่อยไว้ แล้วระบบจะสุ่มให้ด้วย</span></li>
          }
        </ul>
      </section>
    } @else {
      <p>กำลังโหลด</p>
    }
  `,
  styles: `
    .intro {
      margin-bottom: 1rem;
    }
    .list {
      max-width: 40rem;
    }
  `,
})
export class MyFoods {
  private api = inject(FoodApiService);

  protected foods = httpResource<Food[]>(() => `${API_URL}/foods/mine`);
  protected error = signal('');
  protected errorMessage = errorMessage;

  protected remove(food: Food) {
    if (!confirm(`ลบ "${food.name}" ออกจากเมนูของฉัน?`)) return;

    this.error.set('');
    this.api.remove('mine', food.id).subscribe({
      next: () => this.foods.reload(),
      error: (error: unknown) => this.error.set(errorMessage(error)),
    });
  }
}
