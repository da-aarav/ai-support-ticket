# Project Context (Cursor persistent context)

Use this file as standing context for Cursor Agent / Chat on this repo.

## App purpose

Internal Support Ticket Management System. Seeded staff users authenticate, create and update tickets, comment, search/filter/sort, and progress tickets through an enforced status lifecycle. PostgreSQL is the source of truth; the Express API validates all input and enforces the state machine; React is the client UI.

## Selected scope

- **Core** + **Stretch**: JWT auth, sorting (priority/assignee), unit tests + mandatory state-machine integration tests.
- Stack: **React + TypeScript**, **Node/Express + TypeScript**, **PostgreSQL**.
- AI tool: **Cursor**.

## Entities

| Entity | Fields | Notes |
|--------|--------|-------|
| User | id, name, email, role, password_hash | Seeded only; roles `agent` \| `admin`; no user-management UI |
| Ticket | id, title, description, priority, status, assignedTo, createdBy, createdAt, updatedAt | Status default `Open` |
| Comment | id, ticketId, message, createdBy, createdAt | |

## Status state machine (must enforce server-side)

```
Open -> In Progress | Cancelled
In Progress -> Resolved | Cancelled
Resolved -> Closed
Closed | Cancelled -> (none)
```

Any other transition → HTTP **400** with a meaningful message.

## Stack choices

| Layer | Choice |
|-------|--------|
| Frontend | Vite, React 18, TypeScript, React Router, Axios |
| Backend | Express, TypeScript (tsx), pg, zod, jsonwebtoken, bcryptjs |
| DB | PostgreSQL; SQL in `/database`; migrate/seed via Node scripts |
| Tests | Jest, ts-jest, Supertest; `DATABASE_URL_TEST` for integration |

## Coding standards (for Cursor)

- TypeScript throughout backend and frontend.
- Follow existing folder patterns: `routes` → `controllers` → `services` → `db`.
- Validate every request with zod on the backend; never trust the UI.
- `createdBy` always from JWT, never from client body.
- Do **not** invent endpoints outside `api-contract.md`.
- Ask before adding new npm dependencies.
- Never commit secrets (`.env`, real keys); use `.env.example` only.
- Prefer smallest change that solves the request; no drive-by refactors.
- Error shape: `{ error: { message, details? } }`.
- Status updates only via `PATCH /api/tickets/:id/status`, not general PATCH.

## Key paths

- Contract: `api-contract.md`
- Schema/seed: `database/schema-or-migrations/`, `database/seed-data/`; see `database/setup-notes.md`
- Backend: `backend/src/`
- Frontend: `frontend/src/`
- Tests: `backend/tests/`
- Requirements: `requirements-analysis.md`
- Acceptance: `acceptance-criteria.md`

## Seeded demo login

- Email: `aarav@ttn.com`
- Password: `password123`
- Role: `admin`
