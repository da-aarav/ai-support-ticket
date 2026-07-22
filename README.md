# Support Ticket Management System

Internal support-desk app: seeded staff users log in, create and update tickets, comment, search/filter/sort, and move tickets through an **enforced status state machine**. Invalid transitions are rejected by the backend with HTTP `400` even if the UI is bypassed.

**Scope:** Core + Stretch (JWT auth, sorting, unit tests + mandatory state-machine integration tests).  
**Stack:** React + TypeScript, Express + TypeScript, PostgreSQL.  
**API contract (source of truth):** [api-contract.md](api-contract.md)

---

## Features

- JWT login (seeded users only; no signup UI)
- Ticket CRUD, reassignment, comments
- Keyword search (`q`) and status filter; stretch sort by priority / assignee
- Status transitions only via allow-list (see below)
- Backend validation (zod, strict schemas); consistent error JSON
- Ownership: only creator or current assignee may update fields / change status
- Jest + Supertest unit and integration tests

## Status state machine

```
Open        → In Progress | Cancelled
In Progress → Resolved | Cancelled
Resolved    → Closed
Closed / Cancelled → (terminal)
```

New tickets start as `Open`. Implementation: [backend/src/services/stateMachine.ts](backend/src/services/stateMachine.ts).

---

## Tech stack

| Layer | Tech |
|-------|------|
| Frontend | React 18, TypeScript, React Router, Axios, Vite |
| Backend | Node.js, Express 4, TypeScript (tsx), pg, zod, jsonwebtoken, bcryptjs |
| Database | PostgreSQL (raw SQL migrations + seed via `pg`) |
| Testing | Jest, ts-jest, Supertest |

---

## Prerequisites

- **Node.js 18+** and npm
- **PostgreSQL** running locally (see [database/setup-notes.md](database/setup-notes.md) for install tips)
- Git (to clone)

---

## Setup (clean clone)

### 1. Clone and enter the project

```bash
git clone <your-repo-url>
cd ai-practical-assessment
```

### 2. Create PostgreSQL databases

```sql
CREATE DATABASE support_tickets;
CREATE DATABASE support_tickets_test;
```

Use pgAdmin or `psql -U postgres`.

### 3. Backend

```bash
cd backend
cp .env.example .env
```

Edit `.env` and set at least:

- `DATABASE_URL` — your real Postgres user/password/host
- `DATABASE_URL_TEST` — URL for `support_tickets_test`
- `JWT_SECRET` — any long random string (**required**; the API will not start without it)

Then:

```bash
npm install
npm run migrate    # applies database/schema-or-migrations/*.sql
npm run seed       # loads database/seed-data/seed.sql
npm run dev        # http://localhost:4000
```

### 4. Frontend (second terminal)

```bash
cd frontend
cp .env.example .env   # optional; defaults to /api via Vite proxy
npm install
npm run dev            # http://localhost:5173
```

Open http://localhost:5173 and sign in.

### 5. Seeded accounts

Password for all: **`password123`**

| Email | Role |
|-------|------|
| `aarav@ttn.com` | admin |
| `bob@example.com` | agent |
| `carol@example.com` | agent |

---

## Required environment variables

### Backend — [backend/.env.example](backend/.env.example)

| Variable | Required | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Yes | Main Postgres connection string |
| `DATABASE_URL_TEST` | For tests | Integration test database |
| `JWT_SECRET` | Yes | Signs JWTs (no insecure default in normal runs) |
| `JWT_EXPIRES_IN` | No | Default `8h` |
| `PORT` | No | Default `4000` |
| `CORS_ORIGIN` | No | Default `http://localhost:5173` |

### Frontend — [frontend/.env.example](frontend/.env.example)

| Variable | Required | Purpose |
|----------|----------|---------|
| `VITE_API_BASE_URL` | No | Default `/api` (Vite proxies to backend in dev) |

### Secrets policy

- **`.env` is gitignored** (root `.gitignore` includes `.env` and `.env.local`).
- **Only `.env.example` files are committed** — placeholders only, never real passwords or production secrets.
- Do not commit `backend/.env` or paste secrets into README / PR description.

---

## Running tests

```bash
cd backend
npm run test:unit          # no DB — state machine + zod (always runnable)
npm test                   # unit + integration (needs DATABASE_URL_TEST)
npm run test:integration   # integration only
```

- Strategy: [test-strategy.md](test-strategy.md)
- Captured run output: [test-results.md](test-results.md)

Integration suites apply migrations against the **test** DB and truncate tickets/comments between cases.

---

## Project structure

```
api-contract.md              # API source of truth
database/
  schema-or-migrations/      # 001_init.sql
  seed-data/seed.sql
  setup-notes.md
backend/src/                 # Express API (TypeScript)
backend/tests/               # unit/ + integration/
frontend/src/                # React SPA (TypeScript)
```

Assessment / process docs (requirements, design, review, debugging) live at the repo root and under `tool-specific/cursor-workflow/`.

---

## Known limitations

- Users are **seeded only** — no registration, password reset, or user-admin UI.
- Logout is **client-side** (clear JWT); no server token revocation list.
- JWT stored in `localStorage` (fine for this assessment; prefer httpOnly cookies in production).
- No pagination; fine for small internal lists.
- No file attachments, email notifications, or full RBAC beyond creator/assignee update rules.
- Integration tests require a working Postgres `DATABASE_URL_TEST`; unit tests do not.
- Concurrent status updates are not row-locked (assessment scale).

---

## Useful links

| Doc | Purpose |
|-----|---------|
| [UNDERSTANDING.md](UNDERSTANDING.md) | Senior walkthrough + reuse as a base for a new project |
| [database/setup-notes.md](database/setup-notes.md) | Postgres install, migrate, seed, persistence check |
| [api-contract.md](api-contract.md) | Endpoints, validation, errors |
| [pr-description.md](pr-description.md) | PR / submission write-up |
| [debugging-notes.md](debugging-notes.md) | Real issues hit during build |
| [code-review-notes.md](code-review-notes.md) / [review-fixes.md](review-fixes.md) | AI review + applied fixes |
