import { DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { FavoriteService } from '../../core/favorite.service';

@Component({
  selector: 'app-favorites',
  imports: [DecimalPipe, RouterLink],
  template: `
    <h1>เมนูโปรด</h1>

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
                <button type="button" class="link" (click)="favorites.toggle(food).subscribe()">
                  เอาออกจากเมนูโปรด
                </button>
              </span>
            </li>
          } @empty {
            <li>
              <span>
                ยังไม่มีเมนูโปรด <a routerLink="/">สุ่มเมนู</a> แล้วกดเก็บเมนูที่ชอบไว้ที่นี่
              </span>
            </li>
          }
        </ul>
      </section>
    } @else {
      <p>กำลังโหลด</p>
    }
  `,
  styles: '.list { max-width: 40rem; }',
})
export class Favorites {
  protected favorites = inject(FavoriteService);
  protected foods = this.favorites.foods;
  protected errorMessage = errorMessage;

  constructor() {
    // เมนูอาจถูกแก้หรือลบไปหลังโหลดครั้งก่อน จึงโหลดใหม่ทุกครั้งที่เปิดหน้านี้
    this.foods.reload();
  }
}
