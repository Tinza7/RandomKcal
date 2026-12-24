import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from './api';
import { Food, RandomFilters, SaveFood } from './models';

@Injectable({ providedIn: 'root' })
export class FoodApiService {
  private http = inject(HttpClient);
  private url = `${API_URL}/foods`;

  getRandomFood(filters: RandomFilters): Observable<Food> {
    return this.http.get<Food>(`${this.url}/random`, { params: { ...filters } });
  }

  create(food: SaveFood): Observable<Food> {
    return this.http.post<Food>(this.url, food);
  }

  update(id: string, food: SaveFood): Observable<Food> {
    return this.http.put<Food>(`${this.url}/${id}`, food);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`${this.url}/${id}`);
  }
}
