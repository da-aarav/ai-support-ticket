# Acceptance Criteria (Cursor self-check)

Cursor should verify its own output against these before claiming a task is done.
Mirror of root `acceptance-criteria.md`, phrased for Agent self-review.

## After backend status work

- [ ] Illegal transitions return HTTP 400 with `Invalid status transition from '…' to '…'`.
- [ ] Only the five allowed edges succeed.
- [ ] Status cannot be changed via general `PATCH /tickets/:id`.
- [ ] No endpoints exist beyond `api-contract.md`.

## After validation / errors

- [ ] Invalid bodies return 400 with `{ error: { message, details? } }`.
- [ ] Missing ticket/assignee returns 404.
- [ ] Missing/invalid JWT returns 401 on protected routes.

## After tests

- [ ] Integration tests prove valid lifecycle + rejects for illegal transitions.
- [ ] Unit tests cover transition map and zod schemas.
- [ ] Tests do not hardcode secrets; use env / test DB URL.

## After frontend

- [ ] User can create, list, open detail, edit/reassign, comment.
- [ ] Status UI only shows legal next states; backend errors are visible.
- [ ] Keyword search and status filter work; empty results are handled.
- [ ] Login works with seeded `aarav@ttn.com` / `password123`.

## After docs / hygiene

- [ ] README explains migrate, seed, run, test.
- [ ] `.env` not committed; `.env.example` present.
- [ ] No API keys or real production secrets in the repo.

## Core AC mapping (must all pass in Phase 13)

1. Create via UI  
2. View all from DB  
3. Detail view  
4. Update + reassign  
5. Comments  
6. Valid transitions only; invalid rejected  
7. Search + status filter  
8. Persist across restart  
9. Backend validation  
10. No secrets in repo  
11. State-machine integration tests pass  
