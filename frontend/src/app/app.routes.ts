import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/auth.guard';

export const routes: Routes = [
  {
    path: '',
    title: 'RandomKcal: มื้อนี้กินอะไรดี',
    loadComponent: () => import('./pages/home/home').then((m) => m.Home),
  },
  {
    path: 'login',
    title: 'เข้าสู่ระบบ | RandomKcal',
    loadComponent: () => import('./pages/auth/login').then((m) => m.Login),
  },
  {
    path: 'register',
    title: 'สมัครสมาชิก | RandomKcal',
    loadComponent: () => import('./pages/auth/register').then((m) => m.Register),
  },
  {
    path: 'foods/:id',
    title: 'รายละเอียดเมนู | RandomKcal',
    loadComponent: () => import('./pages/food-detail/food-detail').then((m) => m.FoodDetail),
  },
  {
    path: 'history',
    title: 'ประวัติการสุ่ม | RandomKcal',
    loadComponent: () => import('./pages/history/history').then((m) => m.History),
  },
  {
    path: 'favorites',
    title: 'เมนูโปรด | RandomKcal',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/favorites/favorites').then((m) => m.Favorites),
  },
  {
    path: 'my-foods',
    canActivate: [authGuard],
    children: [
      {
        path: '',
        title: 'เมนูของฉัน | RandomKcal',
        loadComponent: () => import('./pages/my-foods/my-foods').then((m) => m.MyFoods),
      },
      {
        path: 'new',
        title: 'เพิ่มเมนู | RandomKcal',
        loadComponent: () => import('./pages/food-form/food-form').then((m) => m.FoodForm),
      },
      {
        path: ':id/edit',
        title: 'แก้ไขเมนู | RandomKcal',
        loadComponent: () => import('./pages/food-form/food-form').then((m) => m.FoodForm),
      },
    ],
  },
  {
    path: 'admin',
    canActivate: [authGuard, adminGuard],
    children: [
      {
        path: '',
        title: 'จัดการระบบ | RandomKcal',
        loadComponent: () => import('./pages/admin/admin').then((m) => m.Admin),
      },
      {
        path: 'foods/new',
        title: 'เพิ่มเมนูระบบ | RandomKcal',
        data: { scope: 'system' },
        loadComponent: () => import('./pages/food-form/food-form').then((m) => m.FoodForm),
      },
      {
        path: 'foods/:id/edit',
        title: 'แก้ไขเมนูระบบ | RandomKcal',
        data: { scope: 'system' },
        loadComponent: () => import('./pages/food-form/food-form').then((m) => m.FoodForm),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
