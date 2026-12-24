import { Component, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';
import { FavoriteService } from '../core/favorite.service';
import { Food } from '../core/models';

@Component({
  selector: 'app-favorite-button',
  template: `
    <button
      type="button"
      class="button"
      [attr.aria-pressed]="favorites.has(food().id)"
      [disabled]="saving()"
      (click)="toggle()"
    >
      {{ favorites.has(food().id) ? '♥ เป็นเมนูโปรดแล้ว' : '♡ เก็บเป็นเมนูโปรด' }}
    </button>
  `,
})
export class FavoriteButton {
  private auth = inject(AuthService);
  private router = inject(Router);
  protected favorites = inject(FavoriteService);

  readonly food = input.required<Food>();
  protected saving = signal(false);

  protected toggle() {
    if (!this.auth.user()) {
      void this.router.navigate(['/login'], {
        queryParams: { returnUrl: `/foods/${this.food().id}` },
      });
      return;
    }

    this.saving.set(true);
    this.favorites.toggle(this.food()).subscribe({
      next: () => this.saving.set(false),
      error: () => this.saving.set(false),
    });
  }
}
