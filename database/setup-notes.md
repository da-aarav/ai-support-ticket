# Database Setup Notes

## Chosen migration approach

**Raw PostgreSQL SQL files + `node-postgres` (`pg`)** — not Prisma, Sequelize, or Knex.

| Piece | Location |
|-------|----------|
| Migrations | [`database/schema-or-migrations/`](schema-or-migrations/) — numbered SQL files (e.g. `001_init.sql`) |
| Seed data | [`database/seed-data/seed.sql`](seed-data/seed.sql) |
| Apply migration | `cd backend && npm run migrate` → runs [`backend/src/db/migrate.ts`](../backend/src/db/migrate.ts) |
| Apply seed | `cd backend && npm run seed` → runs [`backend/src/db/seed.ts`](../backend/src/db/seed.ts) |

Why this approach: assessment-friendly (plain SQL is easy to review), no extra ORM dependency, matches the existing Express + `pg` stack. Stick to this for the whole project.

Constraints: ticket `status` / `priority` and user `role` use **PostgreSQL ENUM** types, plus an explicit **CHECK** on `tickets.status` for defense in depth. Foreign keys: `tickets.assigned_to` → `users.id`, `tickets.created_by` → `users.id`, `comments.ticket_id` → `tickets.id`, `comments.created_by` → `users.id`.

---

## 1. Install PostgreSQL locally

### Windows
1. Download the installer from https://www.postgresql.org/download/windows/ (or use [EDB installer](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads)).
2. During setup, note the **port** (default `5432`) and the **postgres** superuser password you choose.
3. Ensure PostgreSQL service is running (Services → postgresql-x64-… → Running).
4. Optional: add `psql` to PATH (`…\PostgreSQL\16\bin`).

### macOS
```bash
brew install postgresql@16
brew services start postgresql@16
```

### Linux (Debian/Ubuntu)
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo service postgresql start
```

---

## 2. Create the databases

Using `psql` (or pgAdmin Query Tool):

```bash
psql -U postgres
```

```sql
CREATE DATABASE support_tickets;
CREATE DATABASE support_tickets_test;  -- for Jest integration tests
```

Exit with `\q`.

If `psql` is not on PATH, use pgAdmin: create both databases under your server.

---

## 3. Configure environment variables

```bash
cd backend
cp .env.example .env
```

Edit `.env` so the connection matches **your** Postgres user/password/host:

```env
PORT=4000
DATABASE_URL=postgres://postgres:YOUR_PASSWORD@localhost:5432/support_tickets
DATABASE_URL_TEST=postgres://postgres:YOUR_PASSWORD@localhost:5432/support_tickets_test
JWT_SECRET=change-me-to-a-long-random-secret
JWT_EXPIRES_IN=8h
CORS_ORIGIN=http://localhost:5173
```

`.env` is gitignored — never commit real passwords. See also [backend/.env.example](../backend/.env.example).

---

## 4. Run migrations

```bash
cd backend
npm install
npm run migrate
```

This applies all SQL files in `database/schema-or-migrations/` in filename order (currently `001_init.sql`): creates enums, `users`, `tickets`, `comments`, indexes, FKs, and the status CHECK.

Success message: `Schema applied successfully.`

---

## 5. Run the seed script

```bash
cd backend
npm run seed
```

Loads [`database/seed-data/seed.sql`](seed-data/seed.sql):

- **3 users** (admin + 2 agents), password **`password123`**
- **6 tickets** covering every status: Open, In Progress, Resolved, Closed, Cancelled (plus a second Open)
- **Sample comments** on several tickets

Success message: `Seed data inserted successfully.`

### Seeded login

| Email | Role | Password |
|-------|------|----------|
| `aarav@ttn.com` | admin | `password123` |
| `bob@example.com` | agent | `password123` |
| `carol@example.com` | agent | `password123` |

---

## 6. Run the app locally

Terminal 1 — API:

```bash
cd backend
npm run dev
```

Terminal 2 — UI:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — log in with `aarav@ttn.com` / `password123`.

---

## 7. Verify persistence

Data lives in PostgreSQL, not in the Node process.

1. With the app running, note a seeded ticket (or create a new one via the UI).
2. Stop the backend (`Ctrl+C`). Optionally restart the PostgreSQL Windows service.
3. Start the backend again: `cd backend && npm run dev`.
4. Refresh the UI / log in again.
5. Confirm the same tickets and comments are still present.

If data disappears after restart, you likely pointed `DATABASE_URL` at a different database, re-ran `migrate` (which drops tables), or Postgres data directory was reset.

**Note:** Re-running `npm run migrate` **wipes** tables (idempotent drop + create). Re-running `npm run seed` resets to the sample dataset. Day-to-day you only need `npm run dev`.

---

## 8. Integration tests (optional)

```bash
cd backend
# ensure support_tickets_test exists and DATABASE_URL_TEST is set
npm test
```

Unit tests do not need a DB; integration tests apply the migration SQL against the test database automatically.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `password authentication failed` | Fix user/password in `DATABASE_URL` |
| `database "support_tickets" does not exist` | Run `CREATE DATABASE support_tickets;` |
| `connection refused` | Start PostgreSQL service |
| `psql` not found | Use pgAdmin, or add Postgres `bin` to PATH; migrate/seed do **not** require `psql` |
| Empty UI after migrate | Run `npm run seed` again |
