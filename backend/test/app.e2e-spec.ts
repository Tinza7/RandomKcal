import { createTestApp, TestApp } from './test-app.js';

describe('App (e2e)', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());

  it('GET / works without signing in', () =>
    app.http().get('/').expect(200).expect('Hello World!'));
});
