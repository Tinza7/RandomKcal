import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api';
import { Food, FoodScope, RandomFilters, SaveFood } from './models';

const SAVE_URL: Record<FoodScope, string> = {
  mine: `${API_URL}/foods`,
  system: `${API_URL}/admin/foods`,
};

@Injectable({ providedIn: 'root' })
export class FoodApiService {
  private http = inject(HttpClient);

  getRandomFood(filters: RandomFilters): Observable<Food> {
    return this.http.get<Food>(`${API_URL}/foods/random`, { params: { ...filters } });
  }

  create(scope: FoodScope, food: SaveFood): Observable<Food> {
    return this.http.post<Food>(SAVE_URL[scope], food);
  }

  update(scope: FoodScope, id: string, food: SaveFood): Observable<Food> {
    return this.http.put<Food>(`${SAVE_URL[scope]}/${id}`, food);
  }

  remove(scope: FoodScope, id: string): Observable<void> {
    return this.http.delete<void>(`${SAVE_URL[scope]}/${id}`);
  }
}
