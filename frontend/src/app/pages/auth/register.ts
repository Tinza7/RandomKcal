import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  template: `
    <section class="slip narrow">
      <h1>สมัครสมาชิก</h1>

      <form class="fields" ngNativeValidate (ngSubmit)="submit()">
        <label class="field">
          <span>ชื่อที่แสดง</span>
          <input
            name="displayName"
            autocomplete="nickname"
            maxlength="50"
            required
            [(ngModel)]="displayName"
          />
        </label>
        <label class="field">
          <span>อีเมล</span>
          <input type="email" name="email" autocomplete="email" required [(ngModel)]="email" />
        </label>
        <label class="field">
          <span>รหัสผ่าน</span>
          <input
            type="password"
            name="password"
            autocomplete="new-password"
            minlength="8"
            required
            aria-describedby="password-hint"
            [(ngModel)]="password"
          />
          <span id="password-hint" class="muted">อย่างน้อย 8 ตัวอักษร</span>
        </label>

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }

        <button class="button primary" [disabled]="loading()">สมัครสมาชิก</button>
        <p>
          มีบัญชีแล้ว
          <a routerLink="/login" [queryParams]="{ returnUrl: returnUrl() }">เข้าสู่ระบบ</a>
        </p>
      </form>
    </section>
  `,
})
export class Register {
  private auth = inject(AuthService);
  private router = inject(Router);

  readonly returnUrl = input<string>();

  protected displayName = signal('');
  protected email = signal('');
  protected password = signal('');
  protected loading = signal(false);
  protected error = signal('');

  protected submit() {
    this.loading.set(true);
    this.error.set('');

    this.auth
      .register({
        displayName: this.displayName(),
        email: this.email(),
        password: this.password(),
      })
      .subscribe({
        next: () => void this.router.navigateByUrl(this.returnUrl() ?? '/'),
        error: (error: unknown) => {
          this.error.set(errorMessage(error));
          this.loading.set(false);
        },
      });
  }
}
