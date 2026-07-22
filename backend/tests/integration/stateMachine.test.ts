import request from 'supertest';
import { createApp } from '../../src/app';
import { applySchema, seedUsers, clearTicketData, closePool } from '../helpers/db';

const app = createApp();
let token: string;

async function loginAs(email: string): Promise<string> {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email, password: 'password123' });
  return res.body.token as string;
}

async function createTicket(priority = 'High', assignedTo: number | null = null) {
  const res = await request(app)
    .post('/api/tickets')
    .set('Authorization', `Bearer ${token}`)
    .send({ title: 'T', description: 'D', priority, assignedTo });
  return res.body;
}

async function setStatus(id: number, status: string) {
  return request(app)
    .patch(`/api/tickets/${id}/status`)
    .set('Authorization', `Bearer ${token}`)
    .send({ status });
}

beforeAll(async () => {
  await applySchema();
  await seedUsers();
  token = await loginAs('aarav@ttn.com');
});

afterAll(async () => {
  await closePool();
});

beforeEach(async () => {
  await clearTicketData();
});

describe('ticket status state machine (integration)', () => {
  test('new tickets start as Open', async () => {
    const ticket = await createTicket();
    expect(ticket.status).toBe('Open');
  });

  test('happy path: Open -> In Progress -> Resolved -> Closed', async () => {
    const ticket = await createTicket();

    let res = await setStatus(ticket.id, 'In Progress');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('In Progress');

    res = await setStatus(ticket.id, 'Resolved');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Resolved');

    res = await setStatus(ticket.id, 'Closed');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Closed');
  });

  test('Open -> Cancelled is allowed', async () => {
    const ticket = await createTicket();
    const res = await setStatus(ticket.id, 'Cancelled');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Cancelled');
  });

  test('In Progress -> Cancelled is allowed', async () => {
    const ticket = await createTicket();
    await setStatus(ticket.id, 'In Progress');
    const res = await setStatus(ticket.id, 'Cancelled');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('Cancelled');
  });

  test('rejects Open -> Resolved with 400 and meaningful message', async () => {
    const ticket = await createTicket();
    const res = await setStatus(ticket.id, 'Resolved');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Invalid status transition from 'Open' to 'Resolved'");
  });

  test('rejects Open -> Closed with 400 and meaningful message', async () => {
    const ticket = await createTicket();
    const res = await setStatus(ticket.id, 'Closed');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Invalid status transition from 'Open' to 'Closed'");
  });

  test('rejects Resolved -> In Progress with 400', async () => {
    const ticket = await createTicket();
    await setStatus(ticket.id, 'In Progress');
    await setStatus(ticket.id, 'Resolved');
    const res = await setStatus(ticket.id, 'In Progress');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe(
      "Invalid status transition from 'Resolved' to 'In Progress'"
    );
  });

  test('rejects Resolved -> Open with 400', async () => {
    const ticket = await createTicket();
    await setStatus(ticket.id, 'In Progress');
    await setStatus(ticket.id, 'Resolved');
    const res = await setStatus(ticket.id, 'Open');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toContain('Invalid status transition');
  });

  test('rejects Closed -> Open with 400', async () => {
    const ticket = await createTicket();
    await setStatus(ticket.id, 'In Progress');
    await setStatus(ticket.id, 'Resolved');
    await setStatus(ticket.id, 'Closed');
    const res = await setStatus(ticket.id, 'Open');
    expect(res.status).toBe(400);
    expect(res.body.error.message).toBe("Invalid status transition from 'Closed' to 'Open'");
  });

  test('rejects transitions out of a terminal Closed state', async () => {
    const ticket = await createTicket();
    await setStatus(ticket.id, 'In Progress');
    await setStatus(ticket.id, 'Resolved');
    await setStatus(ticket.id, 'Closed');
    const res = await setStatus(ticket.id, 'In Progress');
    expect(res.status).toBe(400);
  });

  test('rejects transitions out of a terminal Cancelled state', async () => {
    const ticket = await createTicket();
    await setStatus(ticket.id, 'Cancelled');
    const res = await setStatus(ticket.id, 'In Progress');
    expect(res.status).toBe(400);
  });

  test('rejects an unknown status value with 400', async () => {
    const ticket = await createTicket();
    const res = await setStatus(ticket.id, 'Frozen');
    expect(res.status).toBe(400);
  });

  test('returns 404 when transitioning a non-existent ticket', async () => {
    const res = await setStatus(999999, 'In Progress');
    expect(res.status).toBe(404);
  });

  test('status cannot be changed via PATCH /:id (only via /status)', async () => {
    const ticket = await createTicket();
    const res = await request(app)
      .patch(`/api/tickets/${ticket.id}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'Resolved' });
    expect(res.status).toBe(400);
  });
});
