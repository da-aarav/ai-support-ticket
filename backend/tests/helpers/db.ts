import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { pool } from '../../src/db/pool';
import type { UserRow } from '../../src/utils/serializers';

const migrationsDir = path.join(
  __dirname,
  '..',
  '..',
  '..',
  'database',
  'schema-or-migrations'
);

export async function applySchema(): Promise<void> {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();
  for (const file of files) {
    const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf8');
    await pool.query(sql);
  }
}

export async function seedUsers(): Promise<UserRow[]> {
  const hash = await bcrypt.hash('password123', 10);
  const { rows } = await pool.query<UserRow>(
    `INSERT INTO users (name, email, role, password_hash) VALUES
       ('Aarav', 'aarav@ttn.com', 'admin', $1),
       ('Bob',   'bob@example.com',   'agent', $1),
       ('Carol', 'carol@example.com', 'agent', $1)
     RETURNING id, name, email, role`,
    [hash]
  );
  return rows;
}

export async function clearTicketData(): Promise<void> {
  await pool.query('TRUNCATE TABLE comments, tickets RESTART IDENTITY CASCADE');
}

export async function closePool(): Promise<void> {
  await pool.end();
}
