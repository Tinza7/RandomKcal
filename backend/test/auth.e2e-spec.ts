import { createTestApp, TestApp } from './test-app.js';

describe('Auth (e2e)', () => {
  let app: TestApp;

  beforeAll(async () => {
    app = await createTestApp();
  });
  afterAll(() => app.close());

  it('registers, logs in and reads the current user', async () => {
    const user = await app.registerUser('ทิน');

    const login = await app
      .http()
      .post('/auth/login')
      .send({ email: user.email.toUpperCase(), password: user.password })
      .expect(200);

    const me = await app
      .http()
      .get('/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`)
      .expect(200);

    expect(me.body).toEqual({
      id: user.id,
      email: user.email,
      displayName: 'ทิน',
      role: 'USER',
    });
  });

  it('stores a hash, never the password itself', async () => {
    const user = await app.registerUser();
    const row = await app.prisma.user.findUniqueOrThrow({
      where: { id: user.id },
    });

    expect(row.passwordHash).toMatch(/^\$2[aby]\$/);
    expect(row.passwordHash).not.toContain(user.password);
  });

  it('rejects an email that is already registered', async () => {
    const { email } = await app.registerUser();

    await app
      .http()
      .post('/auth/register')
      .send({ email, password: 'password-1234', displayName: 'ซ้ำ' })
      .expect(409);
  });

  it.each([
    ['bad email', { email: 'nope', password: 'password-1234' }],
    ['short password', { email: 'a@e2e.test', password: '1234567' }],
    [
      'password over 72 bytes',
      { email: 'a@e2e.test', password: 'ก'.repeat(25) },
    ],
  ])('rejects %s', async (_name, body) => {
    await app
      .http()
      .post('/auth/register')
      .send({ displayName: 'x', ...body })
      .expect(400);
  });

  it('ignores a role sent by the client', async () => {
    const { body } = await app
      .http()
      .post('/auth/register')
      .send({
        email: 'sneaky@e2e.test',
        password: 'password-1234',
        displayName: 'x',
        role: 'ADMIN',
      })
      .expect(201);

    expect(body.user.role).toBe('USER');
  });

  it('gives the same answer for a wrong password and an unknown email', async () => {
    const { email } = await app.registerUser();
    const attempt = (credentials: object) =>
      app.http().post('/auth/login').send(credentials).expect(401);

    const wrong = await attempt({ email, password: 'wrong-password' });
    const unknown = await attempt({
      email: 'nobody@e2e.test',
      password: 'wrong-password',
    });

    expect(wrong.body).toEqual(unknown.body);
  });

  it('rejects missing, broken and orphaned tokens', async () => {
    await app.http().get('/auth/me').expect(401);
    await app
      .http()
      .get('/auth/me')
      .set('Authorization', 'Bearer broken')
      .expect(401);

    const user = await app.registerUser();
    await app.prisma.user.delete({ where: { id: user.id } });
    await app.http().get('/auth/me').set(user.auth).expect(401);
  });
});
