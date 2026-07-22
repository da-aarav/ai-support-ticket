# Feature Spec (for Cursor Agent)

Derived from `requirements-analysis.md`. Implement only what is specified here and in `api-contract.md`.

## Goal

Ship a working Core + Stretch support ticket app: JWT login, ticket CRUD, comments, search/status filter, sort, enforced status state machine, PostgreSQL persistence, integration + unit tests, clear UI errors.

## API (source of truth: `api-contract.md`)

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| POST | `/api/auth/login` | No | `{ email, password }` → `{ token, user }` |
| GET | `/api/users` | Yes | List users for assignee dropdown |
| GET | `/api/tickets` | Yes | List; query: `status`, `priority`, `assignedTo`, `q`, `sortBy`, `order` |
| POST | `/api/tickets` | Yes | Create; status = Open; `createdBy` from token |
| GET | `/api/tickets/:id` | Yes | Detail |
| PATCH | `/api/tickets/:id` | Yes | Update title/description/priority/assignedTo only |
| PATCH | `/api/tickets/:id/status` | Yes | `{ status }` — enforce state machine |
| GET | `/api/tickets/:id/comments` | Yes | List comments |
| POST | `/api/tickets/:id/comments` | Yes | Add comment |

No other endpoints.

## State machine rules

- Allow only: Open→In Progress, In Progress→Resolved, Resolved→Closed, Open→Cancelled, In Progress→Cancelled.
- Reject everything else with **400** and message: `Invalid status transition from '<from>' to '<to>'`.
- Implement as an explicit allow-list in a dedicated module; call it from the status service before UPDATE.

## Validation

- Zod on body, params, and query.
- Create: required title, description, priority; optional assignedTo.
- Update: at least one field; no status field.
- Comment: non-empty message.
- Invalid assignee id → 404.
- Missing ticket → 404.

## Frontend pages

1. **Login** — email/password; store JWT; default seed email OK for demo.
2. **Ticket list** — table; create form; search `q`; status filter; stretch sort; badges; navigate to detail.
3. **Ticket detail** — view + edit/reassign; status buttons = legal next states only; show 400 messages; comments list + add.

## Data / ops

- Migrations: `database/schema-or-migrations/` + seed: `database/seed-data/` (raw SQL + pg).
- Backend scripts: `migrate`, `seed`, `dev`, `test`.
- `.env.example` with `DATABASE_URL`, `DATABASE_URL_TEST`, `JWT_SECRET`, etc.

## Testing requirements

- **Integration:** happy path lifecycle; cancel paths; illegal transitions → 400; auth 401 cases.
- **Unit:** transition map; zod schemas.
- Tests live under `backend/tests/`.

## Explicit non-goals

User admin UI, registration, email notifications, attachments, pagination (unless already present), endpoints not in the contract.
