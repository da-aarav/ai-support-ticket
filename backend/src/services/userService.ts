import { query } from '../db/pool';
import type { UserRow } from '../utils/serializers';

export async function listUsers(): Promise<UserRow[]> {
  const { rows } = await query<UserRow>(
    'SELECT id, name, email, role FROM users ORDER BY name ASC'
  );
  return rows;
}

export async function findByEmail(email: string): Promise<UserRow | null> {
  const { rows } = await query<UserRow>(
    'SELECT id, name, email, role, password_hash FROM users WHERE email = $1',
    [email]
  );
  return rows[0] || null;
}

export async function existsById(id: number): Promise<boolean> {
  const { rows } = await query('SELECT 1 FROM users WHERE id = $1', [id]);
  return rows.length > 0;
}
