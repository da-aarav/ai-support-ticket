# PR Description — Support Ticket Management System

## Summary

Full-stack **Support Ticket Management System** (Core + Stretch): React/TypeScript SPA, Express/TypeScript REST API, PostgreSQL. Internal seeded users authenticate with JWT, manage tickets and comments, search/filter/sort, and progress tickets through a **server-enforced status state machine**. Invalid transitions return `400` with a clear message. Backend validation (zod), ownership checks on updates, integration + unit tests, and assessment documentation are included.

---

## Features Implemented

### Core
- Create / list / view / update tickets (title, description, priority, assignee)
- Comments on tickets
- Keyword search and status filter
- Status transitions via dedicated endpoint + allow-list map
- PostgreSQL persistence (survives restart)
- Backend input validation and meaningful API/UI errors
- No secrets committed (`.env` ignored; `.env.example` only)

### Stretch
- JWT login + protected routes
- Sort by priority / assignee
- Unit tests for state machine + validators
- Creator-or-assignee ownership on ticket update / status change

---

## Technical Changes

- **Backend:** Express + TypeScript (`tsx`), layered routes → controllers → services → `pg`
- Explicit `TRANSITIONS` map in `stateMachine.ts` (not a switch); `PATCH /api/tickets/:id/status`
- Zod `.strict()` schemas; centralized `{ error: { message, details? } }` handler
- Auth: bcrypt login, JWT Bearer, claim validation; `createdBy` from token
- **Frontend:** Vite React SPA — login, list (search/filter/sort/create), detail (edit, status buttons from same map, comments)
- API base URL via `VITE_API_BASE_URL` (default `/api` + Vite proxy)

---

## Database Changes

- Raw SQL approach (not Prisma/Knex): [`database/schema-or-migrations/001_init.sql`](database/schema-or-migrations/001_init.sql)
- Tables: `users` (role + password_hash), `tickets`, `comments` with FKs, ENUMs, status CHECK, indexes
- Seed: [`database/seed-data/seed.sql`](database/seed-data/seed.sql) — 3 users, 6 tickets (all statuses), sample comments
- Apply: `npm run migrate` / `npm run seed` from `backend/` (see [database/setup-notes.md](database/setup-notes.md))

---

## Testing Done

| Suite | Command | Notes |
|-------|---------|-------|
| Unit | `npm run test:unit` | State machine allow/deny + zod (no DB) — **passing** |
| Integration | `npm test` | State machine HTTP + auth + tickets/comments edge cases; needs `DATABASE_URL_TEST` |

Details: [test-strategy.md](test-strategy.md), [test-results.md](test-results.md).

---

## AI Usage Summary

- **Primary tool:** Cursor (Agent + planning docs + review pass)
- Used for: requirements/design docs, scaffolding, state-machine tests, frontend forms, AI-as-reviewer pass ([code-review-notes.md](code-review-notes.md))
- Human owned: contract freeze, dependency choices, Postgres credentials, accept/reject review suggestions ([review-fixes.md](review-fixes.md))
- Rules enforced: no invented endpoints, backend validation, ask before new deps, no secrets in repo

---

## Screenshots / Demo Notes

*(Attach screenshots in the PR UI if required.)*

Suggested demo path:

1. Login as `aarav@ttn.com` / `password123`
2. Create a ticket → appears on list
3. Open detail → move Open → In Progress → Resolved → Closed
4. Attempt an illegal jump (or use only UI buttons — illegal options hidden); show 400 if forced via API
5. Search / filter; add a comment
6. Log in as another user who is neither creator nor assignee → update returns **403**

---

## Known Limitations

- Seeded users only; no registration / password reset
- Client-side logout only (no token denylist)
- JWT in `localStorage`
- No pagination, attachments, or email notifications
- Integration tests blocked until local Postgres credentials match `.env`

---

## Future Improvements

- Row-level locking / conditional UPDATE for concurrent status changes
- httpOnly cookie sessions + CSRF for production
- Cursor-based pagination and full-text search
- Role-based permissions beyond creator/assignee
- React component / E2E tests
- CI pipeline running unit + integration against a service container DB

---

## Secrets check

- [x] `.gitignore` includes `.env` and `.env.local`
- [x] Committed templates only: `backend/.env.example`, `frontend/.env.example`
- [x] README documents that real `.env` must not be committed
- [ ] Before push: confirm `git status` does not list `backend/.env` (init git if needed, then verify)
