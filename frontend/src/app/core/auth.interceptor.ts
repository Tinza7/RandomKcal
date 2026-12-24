import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { API_URL } from './api';
import { AuthService } from './auth.service';

const NO_TOKEN = [`${API_URL}/auth/login`, `${API_URL}/auth/register`];

// แนบ token ไปกับทุก request ที่ยิงหา Backend และจัดการตอน token หมดอายุที่จุดเดียว
export const authInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(API_URL) || NO_TOKEN.includes(request.url)) return next(request);

  const auth = inject(AuthService);
  const router = inject(Router);
  const token = auth.token();
  if (!token) return next(request);

  return next(request.clone({ setHeaders: { Authorization: `Bearer ${token}` } })).pipe(
    tap({
      error: (error: unknown) => {
        if (!(error instanceof HttpErrorResponse) || error.status !== 401) return;

        const wasSignedIn = auth.user() !== null;
        auth.logout();
        if (wasSignedIn) {
          void router.navigate(['/login'], { queryParams: { returnUrl: router.url } });
        }
      },
    }),
  );
};
