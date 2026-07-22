import request from 'supertest';
import { createApp } from '../../src/app';
import { applySchema, seedUsers, closePool } from '../helpers/db';

const app = createApp();

beforeAll(async () => {
  await applySchema();
  await seedUsers();
});

afterAll(async () => {
  await closePool();
});

describe('auth', () => {
  test('logs in a seeded user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav@ttn.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({
      email: 'aarav@ttn.com',
      role: 'admin',
    });
    expect(res.body.user.password_hash).toBeUndefined();
  });

  test('rejects bad password with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'aarav@ttn.com', password: 'wrong' });
    expect(res.status).toBe(401);
  });

  test('rejects unknown email with 401', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: 'password123' });
    expect(res.status).toBe(401);
  });

  test('rejects malformed body with 400', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
  });
});

describe('auth middleware', () => {
  test('protected route rejects missing token with 401', async () => {
    const res = await request(app).get('/api/tickets');
    expect(res.status).toBe(401);
  });

  test('protected route rejects invalid token with 401', async () => {
    const res = await request(app)
      .get('/api/tickets')
      .set('Authorization', 'Bearer not.a.real.token');
    expect(res.status).toBe(401);
  });

  test('protected route accepts a valid token', async () => {
    const login = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'password123' });
    const res = await request(app)
      .get('/api/tickets')
      .set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
  });
});
