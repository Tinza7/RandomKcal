import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from '../../core/api';
import { Food } from '../../core/models';
import { Home } from './home';

const food: Food = {
  id: 'f1',
  name: 'ก๋วยเตี๋ยวเรือ',
  description: null,
  imageUrl: null,
  preparationTime: null,
  servingSize: '1 ถ้วย',
  sourceType: 'SYSTEM',
  category: { id: 'c1', name: 'ก๋วยเตี๋ยว' },
  nutrition: {
    calories: 180,
    protein: null,
    carbohydrates: null,
    fat: null,
    calculationMethod: 'SYSTEM',
    sourceName: null,
    sourceUrl: null,
  },
  ingredients: [],
};

describe('Home', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<Home>;
  let page: HTMLElement;

  beforeEach(async () => {
    localStorage.clear();
    TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Home);
    fixture.detectChanges();
    http
      .expectOne(`${API_URL}/categories`)
      .flush([{ id: 'c1', name: 'ก๋วยเตี๋ยว', description: null, imageUrl: null }]);
    await fixture.whenStable();
    page = fixture.nativeElement;
  });

  const change = (selector: string, value: string) => {
    const element = page.querySelector<HTMLInputElement | HTMLSelectElement>(selector)!;
    element.value = value;
    element.dispatchEvent(new Event(element.tagName === 'SELECT' ? 'change' : 'input'));
  };

  const draw = () => {
    page.querySelector<HTMLButtonElement>('.draw')!.click();
    return http.expectOne((request) => request.url === `${API_URL}/foods/random`);
  };

  it('sends only the filters that were chosen, then shows the food', async () => {
    change('select[name=category]', 'c1');
    change('input[name=maxCalories]', '400');

    const request = draw();
    expect(request.request.params.toString()).toBe('categoryId=c1&maxCalories=400');
    request.flush(food);
    await fixture.whenStable();

    expect(page.querySelector('.result')?.textContent).toContain('ก๋วยเตี๋ยวเรือ');
    expect(page.querySelector('.result')?.textContent).toContain('180');
  });

  it('asks not to repeat the food on screen', async () => {
    draw().flush(food);
    await fixture.whenStable();

    expect(draw().request.params.get('excludeId')).toBe('f1');
  });

  it('keeps guest history in local storage', async () => {
    draw().flush(food);
    await fixture.whenStable();

    const saved = JSON.parse(localStorage.getItem('random-history')!);
    expect(saved[0].food.name).toBe('ก๋วยเตี๋ยวเรือ');
    expect(page.querySelector('aside')?.textContent).toContain('ก๋วยเตี๋ยวเรือ');
  });

  it('explains what to change when nothing matches', async () => {
    draw().flush({ message: 'x' }, { status: 404, statusText: 'Not Found' });
    await fixture.whenStable();

    expect(page.querySelector('[role=alert]')?.textContent).toContain('ลองเปลี่ยนหมวด');
  });
});
