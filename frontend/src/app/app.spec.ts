import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { App } from './app';
import { routes } from './app.routes';
import { API_URL } from './core/api';
import { authInterceptor } from './core/auth.interceptor';
import { AuthService } from './core/auth.service';

const user = { id: 'u1', email: 'a@b.c', displayName: 'ทิน', role: 'USER' };

describe('App', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter(routes),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  const render = async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    return fixture;
  };

  const signIn = () => {
    TestBed.inject(AuthService).login({ email: 'a@b.c', password: 'x' }).subscribe();
    http.expectOne(`${API_URL}/auth/login`).flush({ accessToken: 'token-1', user });
  };

  it('shows guest links, then the user name after signing in', async () => {
    const fixture = await render();
    const header = () => fixture.nativeElement.querySelector('header').textContent;
    expect(header()).toContain('RandomKcal');
    expect(header()).toContain('เข้าสู่ระบบ');
    expect(header()).not.toContain('เมนูของฉัน');

    signIn();
    fixture.detectChanges();

    expect(header()).toContain('ทิน');
    expect(header()).toContain('เมนูของฉัน');
  });

  it('sends guests to the login page and remembers where they were going', async () => {
    await render();
    const router = TestBed.inject(Router);

    await router.navigateByUrl('/my-foods');

    expect(router.url).toBe('/login?returnUrl=%2Fmy-foods');
  });

  it('restores the session from a saved token', () => {
    localStorage.setItem('access-token', 'saved');
    const auth = TestBed.inject(AuthService);

    auth.restore().subscribe();
    const request = http.expectOne(`${API_URL}/auth/me`);
    expect(request.request.headers.get('Authorization')).toBe('Bearer saved');
    request.flush(user);

    expect(auth.user()?.displayName).toBe('ทิน');
  });

  it('clears an expired token', () => {
    localStorage.setItem('access-token', 'expired');
    const auth = TestBed.inject(AuthService);

    auth.restore().subscribe();
    http
      .expectOne(`${API_URL}/auth/me`)
      .flush({ message: 'x' }, { status: 401, statusText: 'Unauthorized' });

    expect(auth.user()).toBeNull();
    expect(localStorage.getItem('access-token')).toBeNull();
  });
});
