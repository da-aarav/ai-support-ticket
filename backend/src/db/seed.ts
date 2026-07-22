import fs from 'fs';
import path from 'path';
import { pool } from './pool';

async function run(): Promise<void> {
  const seedPath = path.join(
    __dirname,
    '..',
    '..',
    '..',
    'database',
    'seed-data',
    'seed.sql'
  );
  const sql = fs.readFileSync(seedPath, 'utf8');
  await pool.query(sql);
  console.log('Seed data inserted successfully.');
}

run()
  .then(() => pool.end())
  .catch((err: Error) => {
    console.error('Seeding failed:', err.message);
    pool.end();
    process.exit(1);
  });
