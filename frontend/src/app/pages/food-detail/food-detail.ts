import { DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { API_URL, errorMessage } from '../../core/api';
import { Food } from '../../core/models';
import { FavoriteButton } from '../../shared/favorite-button';

@Component({
  selector: 'app-food-detail',
  imports: [DecimalPipe, RouterLink, FavoriteButton],
  templateUrl: './food-detail.html',
  styleUrl: './food-detail.scss',
})
export class FoodDetail {
  // มาจาก :id ใน URL
  readonly id = input.required<string>();

  protected food = httpResource<Food>(() => `${API_URL}/foods/${this.id()}`);
  protected errorMessage = errorMessage;
  protected methodLabels = {
    SYSTEM: 'ข้อมูลอ้างอิงของระบบ',
    MANUAL: 'เจ้าของเมนูกรอกเอง',
    INGREDIENT: 'คำนวณจากวัตถุดิบ',
  };
}
