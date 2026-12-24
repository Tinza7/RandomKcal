import { httpResource } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { API_URL } from './api';
import { AuthService } from './auth.service';
import { Food, HistoryItem } from './models';

const STORAGE_KEY = 'random-history';
const MAX_ITEMS = 50;

// ผู้ใช้ที่ล็อกอิน: Backend บันทึกให้ตอนสุ่ม / Guest: เก็บใน Local Storage ของเบราว์เซอร์
@Injectable({ providedIn: 'root' })
export class HistoryService {
  private auth = inject(AuthService);
  private guestItems = signal(readGuestItems());

  readonly remote = httpResource<HistoryItem[]>(() =>
    this.auth.user() ? `${API_URL}/random-history` : undefined,
  );
  readonly items = computed(() => {
    if (!this.auth.user()) return this.guestItems();
    return this.remote.hasValue() ? this.remote.value() : [];
  });

  record(food: Food, filters: Pick<HistoryItem, 'categoryFilter' | 'caloriesFilter'>) {
    if (this.auth.user()) {
      this.remote.reload();
      return;
    }

    const item: HistoryItem = {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      sourceType: food.sourceType,
      ...filters,
      food: {
        id: food.id,
        name: food.name,
        calories: food.nutrition?.calories ?? null,
        isActive: true,
      },
    };
    this.guestItems.update((items) => [item, ...items].slice(0, MAX_ITEMS));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.guestItems()));
  }
}

function readGuestItems(): HistoryItem[] {
  try {
    const items: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}
