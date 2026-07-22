import request from 'supertest';
import { createApp } from '../../src/app';
import { applySchema, seedUsers, clearTicketData, closePool } from '../helpers/db';
import type { UserRow } from '../../src/utils/serializers';

const app = createApp();
let token: string;
let users: UserRow[];

function auth(req: request.Test) {
  return req.set('Authorization', `Bearer ${token}`);
}

beforeAll(async () => {
  await applySchema();
  users = await seedUsers();
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'aarav@ttn.com', password: 'password123' });
  token = res.body.token;
});

afterAll(async () => {
  await closePool();
});

beforeEach(async () => {
  await clearTicketData();
});

describe('tickets CRUD + validation', () => {
  test('creates a ticket with createdBy from the token, status Open', async () => {
    const res = await auth(request(app).post('/api/tickets')).send({
      title: 'Login broken',
      description: 'Cannot log in',
      priority: 'High',
      assignedTo: users[1].id,
    });
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      title: 'Login broken',
      status: 'Open',
      priority: 'High',
      assignedTo: users[1].id,
      createdBy: users[0].id,
    });
  });

  test('rejects ticket creation with missing fields (400)', async () => {
    const res = await auth(request(app).post('/api/tickets')).send({ title: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.length).toBeGreaterThan(0);
  });

  test('rejects creation with a non-existent assignee (404)', async () => {
    const res = await auth(request(app).post('/api/tickets')).send({
      title: 'x',
      description: 'y',
      priority: 'Low',
      assignedTo: 999999,
    });
    expect(res.status).toBe(404);
  });

  test('gets a ticket by id, 404 when missing', async () => {
    const created = await auth(request(app).post('/api/tickets')).send({
      title: 'x',
      description: 'y',
      priority: 'Low',
    });
    const ok = await auth(request(app).get(`/api/tickets/${created.body.id}`));
    expect(ok.status).toBe(200);

    const missing = await auth(request(app).get('/api/tickets/999999'));
    expect(missing.status).toBe(404);
  });

  test('updates editable fields', async () => {
    const created = await auth(request(app).post('/api/tickets')).send({
      title: 'x',
      description: 'y',
      priority: 'Low',
    });
    const res = await auth(request(app).patch(`/api/tickets/${created.body.id}`)).send({
      priority: 'Medium',
      title: 'Updated',
    });
    expect(res.status).toBe(200);
    expect(res.body.priority).toBe('Medium');
    expect(res.body.title).toBe('Updated');
  });

  test('rejects update with no fields (400)', async () => {
    const created = await auth(request(app).post('/api/tickets')).send({
      title: 'x',
      description: 'y',
      priority: 'Low',
    });
    const res = await auth(request(app).patch(`/api/tickets/${created.body.id}`)).send({});
    expect(res.status).toBe(400);
  });

  test('rejects update by a user who is neither creator nor assignee (403)', async () => {
    const created = await auth(request(app).post('/api/tickets')).send({
      title: 'Owned by Aarav',
      description: 'y',
      priority: 'Low',
      assignedTo: users[0].id,
    });

    const bobLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'password123' });

    const res = await request(app)
      .patch(`/api/tickets/${created.body.id}`)
      .set('Authorization', `Bearer ${bobLogin.body.token}`)
      .send({ title: 'Hijack' });

    expect(res.status).toBe(403);
    expect(res.body.error.message).toMatch(/creator or current assignee/i);
  });

  test('allows update by the assignee who is not the creator', async () => {
    const created = await auth(request(app).post('/api/tickets')).send({
      title: 'Assigned to Bob',
      description: 'y',
      priority: 'Low',
      assignedTo: users[1].id,
    });

    const bobLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'bob@example.com', password: 'password123' });

    const res = await request(app)
      .patch(`/api/tickets/${created.body.id}`)
      .set('Authorization', `Bearer ${bobLogin.body.token}`)
      .send({ title: 'Bob updated' });

    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Bob updated');
  });
});

describe('tickets filtering, search, sorting', () => {
  beforeEach(async () => {
    const make = (title: string, description: string, priority: string, assignedTo: number) =>
      auth(request(app).post('/api/tickets')).send({ title, description, priority, assignedTo });
    await make('Alpha login', 'auth issue', 'Low', users[0].id);
    await make('Beta dashboard', 'slow load', 'High', users[1].id);
    await make('Gamma report', 'login export', 'Medium', users[1].id);
  });

  test('filters by priority', async () => {
    const res = await auth(request(app).get('/api/tickets?priority=High'));
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Beta dashboard');
  });

  test('filters by assignedTo', async () => {
    const res = await auth(request(app).get(`/api/tickets?assignedTo=${users[1].id}`));
    expect(res.body).toHaveLength(2);
  });

  test('search q matches title or description (case-insensitive)', async () => {
    const res = await auth(request(app).get('/api/tickets?q=login'));
    expect(res.body).toHaveLength(2);
  });

  test('sorts by priority descending (High first)', async () => {
    const res = await auth(request(app).get('/api/tickets?sortBy=priority&order=desc'));
    expect(res.body.map((t: { priority: string }) => t.priority)).toEqual([
      'High',
      'Medium',
      'Low',
    ]);
  });

  test('sorts by priority ascending (Low first)', async () => {
    const res = await auth(request(app).get('/api/tickets?sortBy=priority&order=asc'));
    expect(res.body.map((t: { priority: string }) => t.priority)).toEqual([
      'Low',
      'Medium',
      'High',
    ]);
  });

  test('rejects invalid sortBy value (400)', async () => {
    const res = await auth(request(app).get('/api/tickets?sortBy=bogus'));
    expect(res.status).toBe(400);
  });
});

describe('comments', () => {
  let ticketId: number;
  beforeEach(async () => {
    const created = await auth(request(app).post('/api/tickets')).send({
      title: 'x',
      description: 'y',
      priority: 'Low',
    });
    ticketId = created.body.id;
  });

  test('adds and lists comments', async () => {
    const add = await auth(request(app).post(`/api/tickets/${ticketId}/comments`)).send({
      message: 'Looking into this',
    });
    expect(add.status).toBe(201);
    expect(add.body).toMatchObject({
      ticketId,
      message: 'Looking into this',
      createdBy: users[0].id,
    });

    const list = await auth(request(app).get(`/api/tickets/${ticketId}/comments`));
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
  });

  test('rejects empty comment (400)', async () => {
    const res = await auth(request(app).post(`/api/tickets/${ticketId}/comments`)).send({
      message: '   ',
    });
    expect(res.status).toBe(400);
  });

  test('404 when commenting on a missing ticket', async () => {
    const res = await auth(request(app).post('/api/tickets/999999/comments')).send({
      message: 'hi',
    });
    expect(res.status).toBe(404);
  });
});
