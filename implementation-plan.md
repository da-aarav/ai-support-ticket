# Implementation Plan

## Overview

Build a full-stack **Support Ticket Management System** with React + TypeScript (UI), Express + TypeScript (API), and PostgreSQL (persistence). Deliver Core features first — especially the enforced status state machine and its integration tests — then Stretch: JWT auth, sorting, and unit tests. Treat `api-contract.md` as the only allowed API surface. Prefer small, reviewable increments; validate everything on the backend; never commit secrets.

---

## Task Breakdown

### Milestone A — Contract & data foundation
1. Author `api-contract.md` (endpoints, enums, error shape, state machine rules).
2. Write `database/schema-or-migrations/001_init.sql` (users with role + password_hash, tickets, comments, indexes).
3. Write `database/seed-data/seed.sql` (seeded users including admin login, sample tickets/comments).
4. Backend migrate/seed runners that apply SQL via `pg` (no dependency on `psql` PATH).

### Milestone B — Backend core
5. Scaffold Express app (config, pool, CORS, JSON, central error handler).
6. Implement zod validators for all inputs.
7. Implement explicit transition map (`stateMachine`) — illegal → ApiError 400.
8. Implement ticket/comment/user services (create, list, get, update, status, comments).
9. Wire filters: status, keyword `q`; stretch: priority/assignee filters + sortBy/order.

### Milestone C — Auth (stretch)
10. Login endpoint (bcrypt verify + JWT).
11. `requireAuth` middleware on all routes except login; `createdBy` from token.

### Milestone D — Tests
12. Unit tests: state machine allow/deny; validators.
13. Integration tests (Supertest + test DB): lifecycle, every illegal transition class, auth 401s.

### Milestone E — Frontend
14. Vite React TypeScript app: login, ticket list (create, search, status filter, sort), detail (edit/reassign, status buttons for legal next states only, comments).
15. Axios client with JWT; surface `{ error.message }` in the UI.

### Milestone F — Docs & hygiene
16. README, `.env.example`, `.gitignore`.
17. Phase 2 planning docs and Cursor workflow artifacts.

---

## Milestones (definition of done)

| Milestone | Done when |
|-----------|-----------|
| A | Schema applies cleanly; seed inserts login user; contract frozen |
| B | Manual API calls can CRUD tickets, comment, and enforce transitions |
| C | Unauthenticated calls to `/api/tickets` return 401; login returns token |
| D | `npm test` unit suite green; integration suite green against `DATABASE_URL_TEST` |
| E | Full Core AC demoable in browser |
| F | Clone → README path works for a new machine |

---

## AI Usage Plan (Cursor)

| Phase | How Cursor is used |
|-------|---------------------|
| Requirements | Paste Core brief; ask for FR/NFR/assumptions/edge cases/PO questions → refine into `requirements-analysis.md` |
| Contract | Generate first draft of `api-contract.md`; human reviews so no extra endpoints sneak in |
| Implementation | Feed one task at a time from `tool-specific/cursor-workflow/tasks.md`; Agent mode implements against `spec.md` + rules |
| State machine | Ask for explicit allow-list + tests for every illegal pair; do not accept “trust the UI” |
| Review | Ask Cursor to review diffs for validation gaps, invented routes, secrets |
| Docs | Draft README from actual scripts; human verifies commands |

**Rules for AI (persistent):** always validate on backend; never invent endpoints; ask before new dependencies; no secrets in repo; TypeScript; smallest change that solves the task.

**Human owns:** product assumptions, final contract freeze, dependency approvals, running migrate/seed against real Postgres credentials, Phase 13 tick-off.

---

## Risks

| Risk | Impact |
|------|--------|
| State machine implemented only in UI | Core fails; invalid transitions possible via curl |
| Invented endpoints / drift from contract | Assessment rule violation |
| Secrets in git (`.env`, real JWT secret) | Security AC fail |
| Integration tests without real Postgres | False confidence / flaky CI |
| Over-building (notifications, roles RBAC, etc.) | Time sink; out of scope |
| TypeScript toolchain / dependency creep | Delays; violates “ask before deps” |
| Comments blocked or allowed inconsistently vs assumptions | Surprises in demo |
| Windows path / `psql` missing | Setup friction for reviewers |

---

## Mitigation

| Risk | Mitigation |
|------|------------|
| UI-only state machine | Dedicated `/status` endpoint + service-layer `assertTransition`; integration tests hit HTTP |
| Contract drift | Write `api-contract.md` first; Cursor rule: do not invent endpoints |
| Secrets | `.gitignore` `.env`; ship `.env.example` only; seed bcrypt hashes, not plaintext in API responses |
| Test DB | Separate `DATABASE_URL_TEST`; document setup; unit tests run without DB |
| Scope creep | Explicit out-of-scope in requirements; stick to Core + named stretch |
| Dependencies | Pin to approved list; ask before adding packages |
| Comments policy | Document assumption (allowed on closed); confirm in clarifications if PO disagrees |
| Setup | Node migrate/seed runners; README with create-database SQL |

---

## Suggested order of work (one Cursor task at a time)

1. Contract → 2. Schema/seed → 3. Backend scaffold → 4. State machine + ticket status → 5. Remaining ticket/comment APIs → 6. Auth → 7. Integration tests → 8. Unit tests → 9. Frontend → 10. README / verify.

Do not start UI before the status endpoint and its tests exist — that is where engineering judgment is graded.
