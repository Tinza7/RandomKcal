import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// ซ่อนหน้าไว้เพื่อความสะดวกของผู้ใช้เท่านั้น การป้องกันจริงอยู่ที่ Backend
export const authGuard: CanActivateFn = (_route, state) =>
  inject(AuthService).user() !== null ||
  inject(Router).createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });

export const adminGuard: CanActivateFn = () =>
  inject(AuthService).isAdmin() || inject(Router).createUrlTree(['/']);
