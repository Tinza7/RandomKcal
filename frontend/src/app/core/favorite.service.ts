import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';
import { Food } from './models';

@Injectable({ providedIn: 'root' })
export class FavoriteService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);

  // โหลดใหม่เองเมื่อผู้ใช้เปลี่ยน (คืน undefined = ยังไม่ล็อกอิน ไม่ต้องยิง API)
  readonly foods = httpResource<Food[]>(() =>
    this.auth.user() ? `${API_URL}/favorites` : undefined,
  );
  private ids = computed(
    () => new Set(this.foods.hasValue() ? this.foods.value().map((food) => food.id) : []),
  );

  has(foodId: string) {
    return this.ids().has(foodId);
  }

  toggle(food: Food): Observable<unknown> {
    const url = `${API_URL}/favorites/${food.id}`;
    const request = this.has(food.id) ? this.http.delete(url) : this.http.put(url, null);
    return request.pipe(tap(() => this.foods.reload()));
  }
}
