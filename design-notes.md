# Design Notes

## Architecture Overview

```text
┌─────────────────────┐     HTTPS/JSON      ┌──────────────────────┐     SQL      ┌─────────────────┐
│  React SPA (Vite)   │ ──────────────────► │  Express REST API    │ ──────────► │  PostgreSQL     │
│  TypeScript         │ ◄────────────────── │  TypeScript          │ ◄────────── │  support_tickets│
│  Port 5173          │     JWT + errors    │  Port 4000           │     rows    │                 │
└─────────────────────┘                     └──────────────────────┘             └─────────────────┘
         │                                            │
         │ localStorage (token)                       │ zod validate, state machine,
         │ axios → /api (Vite proxy)                  │ bcrypt/JWT, services → pg pool
```

- **Frontend:** SPA only; no direct DB access. Calls `/api/*` (dev proxy to Express).
- **Backend:** Stateless REST API. Auth via JWT Bearer token. Business rules (especially status transitions) live in services.
- **Database:** Source of truth. Schema/seed in `/database`. Survives process restart.

Layering on the backend: `routes` → `middleware` (auth, validate) → `controllers` → `services` → `db/pool`.

---

## Frontend Design

| Concern | Approach |
|---------|----------|
| Framework | React 18 + TypeScript + Vite |
| Routing | React Router: `/login`, `/tickets`, `/tickets/:id` |
| Auth state | `AuthContext` + `localStorage` (`token`, `user`) |
| HTTP | Axios client with request interceptor (attach JWT) and response interceptor (normalize `{ error.message }`) |
| Screens | Login; Ticket list (search, filters, sort, create); Ticket detail (view/edit, status actions, comments) |
| Status UX | Detail page only offers **legal next** statuses from a client mirror of the transition map; backend remains authoritative |
| Errors | Inline alerts for login, create, edit, status, and comment failures |

Protected routes redirect unauthenticated users to `/login`.

---

## Backend Design

| Concern | Approach |
|---------|----------|
| Runtime | Node + Express + TypeScript (`tsx` in dev) |
| Config | `dotenv` → `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, etc. |
| Auth | `POST /api/auth/login` issues JWT; `requireAuth` on all other `/api` routes |
| Ownership (stretch) | `PATCH` ticket fields/status allowed only for creator or current assignee (403 otherwise) |
| Validation | Zod schemas per body/params/query before controllers |
| Domain | `stateMachine.ts` allow-list; `ticketService.updateStatus` calls `assertTransition` before UPDATE |
| Status vs update | General `PATCH /tickets/:id` cannot change status; dedicated `PATCH /tickets/:id/status` |
| Errors | Central `errorHandler` → `{ error: { message, details? } }` |

Logout is **client-side only** (clear token/user). No `POST /api/auth/logout` — JWT is not server-revoked in this assessment scope.

---

## Database Design

- Relational model in PostgreSQL: `users`, `tickets`, `comments`.
- Enums for `priority`, `status`, `role`.
- FKs: `tickets.assigned_to` → `users` (nullable, ON DELETE SET NULL); `tickets.created_by` → `users`; `comments.ticket_id` → `tickets` (CASCADE); `comments.created_by` → `users`.
- Indexes on `tickets.status`, `tickets.priority`, `tickets.assigned_to`, `comments.ticket_id`.
- Applied via `npm run migrate` / `npm run seed` (Node runners executing SQL under `database/schema-or-migrations/` and `database/seed-data/`). See [database/setup-notes.md](database/setup-notes.md).

See [data-model.md](data-model.md) for fields, FKs, and the state machine.

---

## Validation Strategy

1. **Frontend:** HTML `required` and disabled buttons for UX only — not security.
2. **Backend (authoritative):** Zod on every mutating/query input.
3. **Domain rules:** Assignee existence checks (404); status transitions via allow-list (400).
4. **Auth:** Login body validated; protected routes require valid JWT (401).

Invalid input never reaches a successful DB write.

---

## Error Handling Strategy

| Situation | HTTP | Response |
|-----------|------|----------|
| Validation (zod) | 400 | `{ error: { message: "Validation failed", details: [...] } }` |
| Illegal status transition | 400 | `{ error: { message: "Invalid status transition from 'X' to 'Y'" } }` |
| Bad credentials / missing token | 401 | `{ error: { message: "..." } }` |
| Missing ticket / assignee | 404 | `{ error: { message: "..." } }` |
| Unexpected | 500 | Generic message; log server-side |

UI maps these messages into alert banners so users see why an action failed.

---

## Link to Test Strategy

Detailed test tiers, cases, and how to run them: **[test-strategy.md](test-strategy.md)** (Phase 4 / testing phase).

Summary already reflected in design:

- **Mandatory:** Supertest integration tests for valid and invalid status transitions.
- **Stretch:** Unit tests for the pure state-machine module and zod schemas; auth 401 cases in integration.

---

## Related artifacts

- [api-contract.md](api-contract.md) — endpoint source of truth  
- [data-model.md](data-model.md) — entities and FKs  
- [ui-flow.md](ui-flow.md) — screens and navigation  
- [requirements-analysis.md](requirements-analysis.md) — FR/NFR and edge cases  
