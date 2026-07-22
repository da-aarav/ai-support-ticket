# Cursor Task List

Feed **one task at a time** to Cursor Agent. Complete and verify before starting the next.

## Phase 2 (docs)

- [x] T0.1 Write `requirements-analysis.md`
- [x] T0.2 Write root `acceptance-criteria.md`
- [x] T0.3 Write `implementation-plan.md`
- [x] T0.4 Write cursor-workflow artifacts (`project-context`, `spec`, `tasks`, tool-specific AC, rules)

## Build order

- [ ] T1. Author / freeze `api-contract.md` (no endpoints beyond this list)
- [ ] T2. Create `database/schema-or-migrations/001_init.sql` (users with role + password_hash, tickets, comments)
- [ ] T3. Create `database/seed-data/seed.sql` (include `aarav@ttn.com` admin)
- [ ] T4. Backend package.json + TypeScript config + `.env.example`
- [ ] T5. Config, pg pool, migrate.ts, seed.ts
- [ ] T6. ApiError, errorHandler, validate (zod) middleware
- [ ] T7. Implement `stateMachine` allow-list + `assertTransition` (400 on illegal)
- [ ] T8. Auth service + login route + requireAuth middleware (JWT)
- [ ] T9. Users list endpoint
- [ ] T10. Tickets: create, list (filter/search/sort), get, update
- [ ] T11. Tickets: `PATCH /:id/status` using state machine
- [ ] T12. Comments: list + create
- [ ] T13. Unit tests: stateMachine + validators
- [ ] T14. Integration tests: state machine + auth + tickets/comments
- [ ] T15. Frontend: AuthContext, login page, API client
- [ ] T16. Frontend: tickets list (create, search, filter, sort)
- [ ] T17. Frontend: ticket detail (edit/reassign, status, comments, errors)
- [ ] T18. README.md + `.gitignore`; verify no secrets committed

## How to prompt each task (template)

```
Read tool-specific/cursor-workflow/project-context.md and spec.md.
Also respect api-contract.md and cursor-rules-or-instructions.md.

Do ONLY this task: [paste one T# line].
Do not invent endpoints. Ask before new dependencies.
When done, summarize files changed.
```

## Verification after each milestone

- After T7–T11: curl/status tests or early integration coverage for transitions.
- After T14: `cd backend && npm test` (unit at minimum; integration if DB available).
- After T17: manual UI walkthrough against Core AC.
- After T18: fresh-clone README dry-run checklist.
