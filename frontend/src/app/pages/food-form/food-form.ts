import { DecimalPipe } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  FormControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { API_URL, errorMessage } from '../../core/api';
import { FoodApiService } from '../../core/food-api.service';
import { Category, Food, FoodScope, Ingredient, SaveFood } from '../../core/models';

type CalorieMode = 'none' | 'manual' | 'ingredients';

// ใช้ทั้งหน้าเพิ่มเมนู (ไม่มี id) และหน้าแก้ไขเมนู (มี id จาก URL)
// scope มาจาก data ใน app.routes.ts บอกว่าเป็นเมนูส่วนตัวหรือเมนูระบบ
@Component({
  selector: 'app-food-form',
  imports: [ReactiveFormsModule, RouterLink, DecimalPipe],
  templateUrl: './food-form.html',
  styleUrl: './food-form.scss',
})
export class FoodForm {
  private api = inject(FoodApiService);
  private router = inject(Router);
  private fb = inject(NonNullableFormBuilder);

  readonly id = input<string>();
  readonly scope = input<FoodScope>('mine');
  protected listPath = computed(() => (this.scope() === 'system' ? '/admin' : '/my-foods'));

  protected categories = httpResource<Category[]>(() => `${API_URL}/categories`);
  protected ingredients = httpResource<Ingredient[]>(() => `${API_URL}/ingredients`);
  protected food = httpResource<Food>(() => this.id() && `${API_URL}/foods/${this.id()}`);

  protected saving = signal(false);
  protected error = signal('');
  protected errorMessage = errorMessage;

  protected form = this.fb.group({
    name: ['', [Validators.required, Validators.pattern(/\S/)]],
    categoryId: ['', Validators.required],
    description: '',
    imageUrl: '',
    servingSize: '',
    preparationTime: new FormControl<number | null>(null),
    calorieMode: this.fb.control<CalorieMode>('none'),
    calories: new FormControl<number | null>(null),
    protein: new FormControl<number | null>(null),
    carbohydrates: new FormControl<number | null>(null),
    fat: new FormControl<number | null>(null),
    sourceName: '',
    sourceUrl: '',
    ingredients: this.fb.array([this.createIngredientRow()]),
  });

  private formValue = toSignal(this.form.valueChanges, { initialValue: this.form.value });

  // ตัวอย่างผลรวมให้ดูระหว่างกรอก ค่าจริงคำนวณอีกครั้งที่ Backend
  protected estimatedCalories = computed(() => {
    const kcalById = new Map(
      this.ingredients.hasValue()
        ? this.ingredients.value().map((item) => [item.id, item.caloriesPer100g])
        : [],
    );
    return (this.formValue().ingredients ?? []).reduce(
      (total, row) =>
        total + ((kcalById.get(row.ingredientId ?? '') ?? 0) * (row.quantity ?? 0)) / 100,
      0,
    );
  });

  constructor() {
    // โหลดเมนูเดิมเสร็จเมื่อไร ให้เติมลงฟอร์ม
    effect(() => {
      if (this.food.hasValue()) this.fillForm(this.food.value());
    });
  }

  protected get rows() {
    return this.form.controls.ingredients;
  }

  protected addRow() {
    this.rows.push(this.createIngredientRow());
  }

  protected save() {
    const body = this.toRequest();
    if (!body) return;

    this.saving.set(true);
    this.error.set('');
    const id = this.id();
    const request = id
      ? this.api.update(this.scope(), id, body)
      : this.api.create(this.scope(), body);

    request.subscribe({
      next: () => void this.router.navigate([this.listPath()]),
      error: (error: unknown) => {
        this.error.set(errorMessage(error));
        this.saving.set(false);
      },
    });
  }

  private createIngredientRow(ingredientId = '', quantity: number | null = null) {
    return this.fb.group({
      ingredientId,
      quantity: new FormControl<number | null>(quantity),
    });
  }

  private fillForm(food: Food) {
    const { nutrition, ingredients } = food;
    const fromIngredients = ingredients.length > 0;

    this.form.patchValue({
      name: food.name,
      categoryId: food.category.id,
      description: food.description ?? '',
      imageUrl: food.imageUrl ?? '',
      servingSize: food.servingSize ?? '',
      preparationTime: food.preparationTime,
      calorieMode: fromIngredients ? 'ingredients' : nutrition ? 'manual' : 'none',
      calories: nutrition?.calories ?? null,
      protein: nutrition?.protein ?? null,
      carbohydrates: nutrition?.carbohydrates ?? null,
      fat: nutrition?.fat ?? null,
      sourceName: nutrition?.sourceName ?? '',
      sourceUrl: nutrition?.sourceUrl ?? '',
    });

    if (fromIngredients) {
      this.rows.clear();
      ingredients.forEach((item) =>
        this.rows.push(this.createIngredientRow(item.ingredientId, item.quantity)),
      );
    }
  }

  // คืน null ถ้ายังกรอกไม่ครบ พร้อมบอกว่าขาดอะไร
  private toRequest(): SaveFood | null {
    this.form.markAllAsTouched();
    const value = this.form.getRawValue();

    if (this.form.invalid) return this.fail('กรอกชื่อเมนูและเลือกหมวดก่อนบันทึก');

    const isManual = value.calorieMode === 'manual';
    if (isManual && value.calories === null) return this.fail('กรอกจำนวน kcal ก่อนบันทึก');

    const ingredients = value.calorieMode === 'ingredients' ? value.ingredients : [];
    if (value.calorieMode === 'ingredients') {
      if (!ingredients.length) return this.fail('เพิ่มวัตถุดิบอย่างน้อย 1 อย่าง');
      if (ingredients.some((row) => !row.ingredientId || !row.quantity)) {
        return this.fail('เลือกวัตถุดิบและใส่จำนวนกรัมให้ครบทุกแถว');
      }
    }

    return {
      name: value.name,
      categoryId: value.categoryId,
      description: value.description || null,
      imageUrl: value.imageUrl || null,
      servingSize: value.servingSize || null,
      preparationTime: value.preparationTime,
      nutrition: isManual
        ? {
            calories: value.calories!,
            protein: value.protein,
            carbohydrates: value.carbohydrates,
            fat: value.fat,
            sourceName: value.sourceName || null,
            sourceUrl: value.sourceUrl || null,
          }
        : null,
      ingredients: ingredients.map((row) => ({
        ingredientId: row.ingredientId,
        quantity: row.quantity!,
      })),
    };
  }

  private fail(message: string) {
    this.error.set(message);
    return null;
  }
}
