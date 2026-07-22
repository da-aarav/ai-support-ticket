# Test Results

Captured from actual Jest runs on this machine. Not a description of intended tests.

**Date:** 2026-07-17  
**Command cwd:** `backend/`  
**Environment note:** PostgreSQL rejected `DATABASE_URL_TEST` credentials (`password authentication failed for user "postgres"`), so **integration suites could not connect**. Unit suites do not need a DB and passed fully.

After fixing `DATABASE_URL_TEST` in `backend/.env` and creating `support_tickets_test`, re-run `npm test` and replace the “Full suite” section below with the new output.

---

## 1) Unit tests only (no DB) — PASSED

**Command:**

```bash
cd backend && npx jest tests/unit --runInBand
```

**Actual output (summary):**

```
PASS tests/unit/stateMachine.test.ts
  state machine - allowed transitions
    √ allows Open -> In Progress
    √ allows In Progress -> Resolved
    √ allows Resolved -> Closed
    √ allows Open -> Cancelled
    √ allows In Progress -> Cancelled
  state machine - rejected transitions
    √ rejects Open -> Resolved with 400
    √ rejects Open -> Closed with 400
    √ rejects In Progress -> Open with 400
    √ rejects In Progress -> Closed with 400
    √ rejects Resolved -> Open with 400
    √ rejects Resolved -> In Progress with 400
    √ rejects Resolved -> Cancelled with 400
    √ rejects Closed -> Open with 400
    √ rejects Closed -> In Progress with 400
    √ rejects Closed -> Resolved with 400
    √ rejects Closed -> Cancelled with 400
    √ rejects Cancelled -> Open with 400
    √ rejects Cancelled -> In Progress with 400
    √ rejects Cancelled -> Resolved with 400
    √ rejects Cancelled -> Closed with 400
    √ rejects identity transition (same status)
    √ rejects unknown status value

PASS tests/unit/validators.test.ts
  createTicketSchema
    √ accepts a valid ticket
    √ rejects empty title
    √ rejects invalid priority
    √ allows omitting assignedTo
  updateTicketSchema
    √ rejects empty object (no fields)
    √ accepts a single field
  loginSchema
    √ rejects invalid email
  createCommentSchema
    √ rejects empty message
  listTicketsQuerySchema
    √ coerces assignedTo to number
    √ rejects invalid sortBy

Test Suites: 2 passed, 2 total
Tests:       32 passed, 32 total
Snapshots:   0 total
Time:        1.452 s
Ran all test suites matching /tests\\unit/i.
```

| Metric | Value |
|--------|-------|
| Suites | **2 passed** / 2 |
| Tests | **32 passed** / 32 |
| Failures | **0** |

---

## 2) Full suite (`npm test`) — PARTIAL FAIL (DB auth)

**Command:**

```bash
cd backend && npx jest --runInBand
```

**Actual summary:**

```
FAIL tests/integration/tickets.test.ts
FAIL tests/integration/stateMachine.test.ts
FAIL tests/integration/auth.test.ts
PASS tests/unit/stateMachine.test.ts
PASS tests/unit/validators.test.ts

Test Suites: 3 failed, 2 passed, 5 total
Tests:       38 failed, 32 passed, 70 total
Snapshots:   0 total
Time:        5.141 s
Ran all test suites.
```

**Root cause (from failing `beforeAll`):**

```
error: password authentication failed for user "postgres"
  at applySchema (tests/helpers/db.ts:23:5)
```

All 38 integration failures share this connection error — they are **environment failures**, not assertion failures on the state machine.

| Metric | Value |
|--------|-------|
| Suites | 2 passed (unit), 3 failed (integration) / 5 |
| Tests | **32 passed**, **38 failed** / 70 |
| Integration | Blocked until Postgres credentials / `support_tickets_test` are fixed |

---

## 3) How to get a full green run

1. Create DB: `CREATE DATABASE support_tickets_test;`
2. Set `DATABASE_URL_TEST` in `backend/.env` to a working connection string.
3. `cd backend && npm test`
4. Paste the new Jest summary into this file (replace section 2).

Expected when DB works: all suites in `tests/integration/` and `tests/unit/` green, including mandatory state-machine integration coverage in `tests/integration/stateMachine.test.ts`.

---

## Test layout

```
backend/tests/
  helpers/db.ts
  unit/
    stateMachine.test.ts
    validators.test.ts
  integration/
    stateMachine.test.ts   # mandatory
    auth.test.ts
    tickets.test.ts        # edge cases + ownership
```

Strategy details: [test-strategy.md](test-strategy.md).
