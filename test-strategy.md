# Test Strategy

## Test Scope

| Tier | In scope? | Tooling | Location |
|------|-----------|---------|----------|
| **Mandatory: API integration — state machine** | Yes | Jest + Supertest + PostgreSQL test DB | [`backend/tests/integration/stateMachine.test.ts`](backend/tests/integration/stateMachine.test.ts) |
| **Stretch: Unit — transition map + validators** | Yes | Jest (no DB) | [`backend/tests/unit/`](backend/tests/unit/) |
| **Stretch: Edge / failure cases** | Yes | Jest + Supertest | [`backend/tests/integration/tickets.test.ts`](backend/tests/integration/tickets.test.ts), [`auth.test.ts`](backend/tests/integration/auth.test.ts) |
| Component / React Testing Library | No | — | See “Tests Not Covered” |
| E2E (Playwright/Cypress) | No | — | See “Tests Not Covered” |

All automated tests live under **`backend/tests/`** (`unit/`, `integration/`, `helpers/`).

Integration suites apply schema from `database/schema-or-migrations/` against `DATABASE_URL_TEST` and clear ticket/comment rows between cases so seed/dev data is not polluted.

---

## Unit Tests

**Purpose:** Prove pure logic with no HTTP or database.

| File | What it covers |
|------|----------------|
| `unit/stateMachine.test.ts` | Every **allowed** edge of `TRANSITIONS`; every **disallowed** from→to pair → throws with status 400 semantics; identity transition; unknown status |
| `unit/validators.test.ts` | Zod schemas: create/update ticket, login, comment, list query coercion / rejection |

Run without Postgres:

```bash
cd backend && npx jest tests/unit --runInBand
```

---

## Component Tests

**Not implemented** for this assessment. UI is verified manually against Core AC (create, filter, status buttons, errors). Rationale: grading weight is on backend state-machine integration; time was spent on API tests and ownership/auth instead of RTL suite.

---

## API / Integration Tests

**Purpose:** Prove real Express routes + DB + auth behavior.

| File | Focus |
|------|--------|
| `integration/stateMachine.test.ts` | **Mandatory.** Valid transitions return **200** with updated status; invalid return **400** with `Invalid status transition from 'X' to 'Y'`; 404 for missing ticket; status not changeable via general PATCH |
| `integration/auth.test.ts` | Login success/fail; protected routes reject missing/invalid JWT |
| `integration/tickets.test.ts` | CRUD, filters/search/sort, comments, ownership 403 |

Valid transitions covered explicitly:

1. Open → In Progress  
2. In Progress → Resolved  
3. Resolved → Closed  
4. Open → Cancelled  
5. In Progress → Cancelled  

Invalid examples (non-exhaustive but ≥4 named in suite): Open→Resolved, Open→Closed, Resolved→In Progress, Closed→Open, plus terminal / unknown.

Run (requires `support_tickets_test` + `DATABASE_URL_TEST`):

```bash
cd backend && npm test
```

---

## Edge Case Tests

Covered in integration suites:

| Case | Expected |
|------|----------|
| Missing create fields | 400 + `details` |
| Non-existent assignee | 404 |
| Empty update body | 400 |
| Malformed / missing ticket id on transition | 404 |
| Comment on nonexistent ticket | 404 |
| Empty comment message | 400 |
| Search/filter with no matches | 200 + `[]` |
| Invalid `sortBy` | 400 |
| Bad login / missing token | 401 |
| Update by non-creator/non-assignee | 403 |

---

## Tests Not Covered (and why)

| Area | Why skipped |
|------|-------------|
| React component unit tests | Stretch not selected; manual UI check sufficient for assessment demo |
| Browser E2E | High setup cost; Core AC demoed manually |
| Load / performance tests | Out of scope for small internal tool |
| Full matrix of every invalid status pair via HTTP | Unit suite already covers all pairs; integration samples representative invalids + happy paths |
| True transaction rollback per test | Suite uses truncate of tickets/comments between tests on a dedicated test DB instead |

---

## How to interpret results

See [`test-results.md`](test-results.md) for **actual** Jest output (pass/fail counts), not a description of intended tests.
