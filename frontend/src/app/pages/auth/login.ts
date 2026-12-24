import { Component, inject, input, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../core/api';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  template: `
    <section class="slip narrow">
      <h1>เข้าสู่ระบบ</h1>

      <form class="fields" ngNativeValidate (ngSubmit)="submit()">
        <label class="field">
          <span>อีเมล</span>
          <input type="email" name="email" autocomplete="email" required [(ngModel)]="email" />
        </label>
        <label class="field">
          <span>รหัสผ่าน</span>
          <input
            type="password"
            name="password"
            autocomplete="current-password"
            required
            [(ngModel)]="password"
          />
        </label>

        @if (error()) {
          <p class="error" role="alert">{{ error() }}</p>
        }

        <button class="button primary" [disabled]="loading()">เข้าสู่ระบบ</button>
        <p>
          ยังไม่มีบัญชี
          <a routerLink="/register" [queryParams]="{ returnUrl: returnUrl() }">สมัครสมาชิก</a>
        </p>
      </form>
    </section>
  `,
})
export class Login {
  private auth = inject(AuthService);
  private router = inject(Router);

  // มาจาก ?returnUrl= หน้าที่ผู้ใช้ตั้งใจจะเปิดก่อนถูกพามาล็อกอิน
  readonly returnUrl = input<string>();

  protected email = signal('');
  protected password = signal('');
  protected loading = signal(false);
  protected error = signal('');

  protected submit() {
    this.loading.set(true);
    this.error.set('');

    this.auth.login({ email: this.email(), password: this.password() }).subscribe({
      next: () => void this.router.navigateByUrl(this.returnUrl() ?? '/'),
      error: (error: unknown) => {
        this.error.set(errorMessage(error));
        this.loading.set(false);
      },
    });
  }
}
