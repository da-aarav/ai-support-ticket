import fs from 'fs';
import path from 'path';
import { pool } from './pool';

const migrationsDir = path.join(
  __dirname,
  '..',
  '..',
  '..',
  'database',
  'schema-or-migrations'
);

async function run(): Promise<void> {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith('.sql'))
    .sort();

  if (files.length === 0) {
    throw new Error(`No .sql migration files found in ${migrationsDir}`);
  }

  for (const file of files) {
    const fullPath = path.join(migrationsDir, file);
    const sql = fs.readFileSync(fullPath, 'utf8');
    await pool.query(sql);
    console.log(`Applied migration: ${file}`);
  }

  console.log('Schema applied successfully.');
}

run()
  .then(() => pool.end())
  .catch((err: Error) => {
    console.error('Migration failed:', err.message);
    pool.end();
    process.exit(1);
  });
