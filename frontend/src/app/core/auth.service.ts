import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, of, tap } from 'rxjs';
import { API_URL } from './api';
import { User } from './models';

const TOKEN_KEY = 'access-token';

interface Session {
  accessToken: string;
  user: User;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private currentUser = signal<User | null>(null);

  readonly token = signal(localStorage.getItem(TOKEN_KEY));
  readonly user = this.currentUser.asReadonly();
  readonly isAdmin = computed(() => this.user()?.role === 'ADMIN');

  // เรียกตอนเปิดเว็บ: ถ้ามี token ค้างอยู่ให้ถาม Backend ว่ายังใช้ได้ไหม
  restore(): Observable<User | null> {
    if (!this.token()) return of(null);
    return this.http.get<User>(`${API_URL}/auth/me`).pipe(
      tap((user) => this.currentUser.set(user)),
      catchError(() => of(null)),
    );
  }

  login(body: { email: string; password: string }) {
    return this.http
      .post<Session>(`${API_URL}/auth/login`, body)
      .pipe(tap((session) => this.start(session)));
  }

  register(body: { email: string; password: string; displayName: string }) {
    return this.http
      .post<Session>(`${API_URL}/auth/register`, body)
      .pipe(tap((session) => this.start(session)));
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this.token.set(null);
    this.currentUser.set(null);
  }

  private start({ accessToken, user }: Session) {
    localStorage.setItem(TOKEN_KEY, accessToken);
    this.token.set(accessToken);
    this.currentUser.set(user);
  }
}
