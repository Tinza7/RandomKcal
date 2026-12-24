import { DatePipe, DecimalPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth.service';
import { HistoryService } from '../../core/history.service';

@Component({
  selector: 'app-history',
  imports: [DatePipe, DecimalPipe, RouterLink],
  template: `
    <h1>ประวัติการสุ่ม</h1>

    @if (!auth.user()) {
      <p class="hint">
        ประวัตินี้เก็บอยู่ในเบราว์เซอร์นี้เท่านั้น
        <a routerLink="/login" [queryParams]="{ returnUrl: '/history' }">เข้าสู่ระบบ</a>
        เพื่อบันทึกการสุ่มครั้งต่อไปไว้กับบัญชี
      </p>
    }

    @if (history.remote.error()) {
      <p class="error" role="alert">{{ errorMessage(history.remote.error()) }}</p>
    } @else {
      <section class="slip copy list">
        <ul class="orders">
          @for (item of history.items(); track item.id) {
            <li>
              @if (item.food.isActive) {
                <a class="dish" [routerLink]="['/foods', item.food.id]">{{ item.food.name }}</a>
              } @else {
                <span class="dish">{{ item.food.name }}</span>
              }
              <span class="kcal">{{ item.food.calories | number: '1.0-0' }}</span>
              <span class="note">
                {{ item.createdAt | date: 'd/M/yyyy HH:mm' }}
                @if (item.categoryFilter) {
                  หมวด{{ item.categoryFilter }}
                }
                @if (item.caloriesFilter) {
                  ไม่เกิน {{ item.caloriesFilter | number }} kcal
                }
                @if (!item.food.isActive) {
                  (เมนูนี้ถูกลบแล้ว)
                }
              </span>
            </li>
          } @empty {
            <li>
              @if (history.remote.isLoading()) {
                <span>กำลังโหลด</span>
              } @else {
                <span>ยังไม่เคยสุ่มเมนู <a routerLink="/">เริ่มสุ่มมื้อแรก</a></span>
              }
            </li>
          }
        </ul>
      </section>
    }
  `,
  styles: `
    .hint {
      max-width: 40rem;
      margin-bottom: 1rem;
    }
    .list {
      max-width: 40rem;
    }
  `,
})
export class History {
  protected auth = inject(AuthService);
  protected history = inject(HistoryService);
  protected errorMessage = errorMessage;

  constructor() {
    // เมนูอาจถูกแก้หรือลบไปหลังโหลดครั้งก่อน จึงโหลดใหม่ทุกครั้งที่เปิดหน้านี้
    this.history.remote.reload();
  }
}
