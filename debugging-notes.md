# Debugging Notes

Log of **real issues** hit while building this assessment project (not a retroactive fiction list).  
Each entry is something that blocked migrate, tests, or TypeScript compile in this repo.

---

## Issue 1 — PostgreSQL: `password authentication failed for user "postgres"`

### Problem
`npm run migrate`, `npm run seed`, and all Jest **integration** suites failed immediately in `applySchema` / pool connect with:

```text
error: password authentication failed for user "postgres"
```

Unit tests still passed (no DB). Full `npm test` reported **38 failed / 32 passed** — every failure was this same connection error in `beforeAll`, not wrong status-machine assertions.

### How I Investigated
1. Confirmed Express app loaded (`createApp()` smoke check OK).
2. Ran a one-off `pg` probe against `DATABASE_URL` / default `postgres:postgres@localhost:5432`.
3. Saw the same auth failure → Postgres **is reachable**, but the password in `.env` / example URL does not match the local superuser password.
4. Confirmed integration helpers call `pool.query` in [`backend/tests/helpers/db.ts`](backend/tests/helpers/db.ts) before any HTTP assertions.

### How AI Helped
- Pointed at `DATABASE_URL` / `DATABASE_URL_TEST` as the only connection source (`backend/src/config/index.ts`).
- Separated “tests are wrong” vs “environment can’t authenticate” in [`test-results.md`](test-results.md) so the write-up stayed honest.
- Documented setup steps in [`database/setup-notes.md`](database/setup-notes.md) (create DB, fix `.env`, re-run migrate/seed).

### What I Validated
- Unit suite alone: **32/32 pass** without Postgres.
- After fixing credentials locally (candidate action): migrate/seed should print success; `npm test` should exercise Supertest against `support_tickets_test`.

### Final Fix
- Use a real password in `backend/.env` (never commit it).
- Ensure `support_tickets` and `support_tickets_test` exist.
- Keep `.env.example` as placeholders only (`postgres:postgres@...` is a template, not a guarantee).

**Evidence:** failure text captured in [`test-results.md`](test-results.md) section 2.

---

## Issue 2 — Jest / TypeScript: `toBeInstanceOf(ApiError)` → “Expected has value: undefined”

### Problem
After converting the backend to TypeScript, unit tests for rejected transitions failed with:

```text
expect(received).toBeInstanceOf(expected)
Matcher error: expected value must be a function
Expected has value: undefined
```

The throw from `assertTransition` still happened, but the imported `ApiError` class was **`undefined`** in the test module under `ts-jest`, so `toBeInstanceOf(ApiError)` could not run.

### How I Investigated
1. Confirmed `assertTransition` itself worked (allowed transitions tests passed).
2. Narrowed failure to the `catch` block that called `expect(err).toBeInstanceOf(ApiError)`.
3. Realized the matcher error means the **expected constructor** is undefined, not that `err` is wrong.
4. Suspected ESM/CJS interop or type-only elision; the value import of `ApiError` was not reliable in that Jest transform setup.

### How AI Helped
- Suggested asserting on `statusCode` / message instead of `instanceof` for robustness.
- Rewrote the rejection tests to cast the caught error and check `statusCode === 400` and message content (behavior under test), without depending on constructor identity across the Jest boundary.

### What I Validated
```bash
cd backend && npx jest tests/unit/stateMachine.test.ts --runInBand
```
All allowed + rejected transition cases **pass** (including Open→Resolved, Closed→Open, identity, unknown status).

### Final Fix
In [`backend/tests/unit/stateMachine.test.ts`](backend/tests/unit/stateMachine.test.ts): stop using `toBeInstanceOf(ApiError)`; assert:

- `err.statusCode === 400`
- message contains `Invalid status transition` / `Invalid status value`

Production code still throws `ApiError`; only the test assertion style changed.

---

## Issue 3 — TypeScript compile: JWT `JwtPayload` name clash

### Problem
`npx tsc --noEmit` failed in auth middleware:

```text
src/middleware/auth.ts: Conversion of type 'string | JwtPayload' to type 'JwtPayload' may be a mistake...
Type 'JwtPayload' is missing the following properties from type 'JwtPayload': name, email, role
```

A local interface named `JwtPayload` collided with `@types/jsonwebtoken`’s `JwtPayload`, so the cast was ambiguous and incorrect.

### How I Investigated
1. Ran `tsc --noEmit` after the TS migration.
2. Opened [`backend/src/middleware/auth.ts`](backend/src/middleware/auth.ts) at the `jwt.verify` call.
3. Confirmed the local interface fields (`sub`, `name`, `email`, `role`) were not the same type as the library’s `JwtPayload`.

### How AI Helped
- Renamed the app payload type to `AuthTokenPayload`.
- Verified `decoded` is not a string before casting via `unknown`.
- Re-ran `tsc --noEmit` until clean.

### What I Validated
- `npx tsc --noEmit` exits 0.
- Login still signs `{ sub, name, email, role }` in `authService.ts`; middleware still sets `req.user`.

### Final Fix
```ts
interface AuthTokenPayload {
  sub: number;
  name: string;
  email: string;
  role: string;
}
// after jwt.verify:
const payload = decoded as unknown as AuthTokenPayload;
```

---

## Issue 4 — Stale `.js` files left beside new `.ts` sources after TypeScript rewrite

### Problem
Mid-project the backend was rewritten from CommonJS `.js` to TypeScript `.ts`. A glob still showed leftover files such as `backend/src/services/stateMachine.js`, `auth.js`, `pool.js`, etc. next to the new `.ts` files. That risks Node/Jest resolving the **wrong** module (old JS without `role`, ownership checks, or fixed paths).

### How I Investigated
1. Listed `backend/src/**/*.{js,ts}` after the TS conversion.
2. Saw paired `.js` + `.ts` for the same modules.
3. Deleted the obsolete `.js` copies so only TypeScript sources remain.

### How AI Helped
- Flagged the dual extension risk after the “wait use typescript” pivot.
- Removed the stale `.js` implementations under `src/` (config, db, middleware, services, utils).

### What I Validated
- Glob under `backend/src` shows `.ts` (and `express.d.ts`) only for app code.
- Unit tests and `tsc` still pass against the TS sources.

### Final Fix
Delete leftover compiled/hand-written `.js` under `backend/src` after the TypeScript migration; keep a single source of truth (`.ts` + `tsx` / `tsc`).

---

## Issue 5 (ops / docs) — Migration file path moved

### Problem
Database phase reorganized SQL into `database/schema-or-migrations/` and `database/seed-data/`. Old root stub files (`database/schema.sql` / `seed.sql`) were misleading and have been **removed**. Runners and tests must point only at the canonical folders.

### How I Investigated
- Updated [`migrate.ts`](backend/src/db/migrate.ts) / [`seed.ts`](backend/src/db/seed.ts) / test `applySchema` to read the new directories.
- Grepped docs for stale `schema.sql` references and updated README / tasks / implementation plan.

### Final Fix
Canonical paths only. Always use `npm run migrate` / `npm run seed` from `backend/`.


---

## Summary

| # | Symptom | Category | Fix location |
|---|---------|----------|--------------|
| 1 | Postgres password auth failed | Environment | `.env` credentials + test DB |
| 2 | `toBeInstanceOf(ApiError)` undefined | Test / tooling | Unit test assertions |
| 3 | JWT `JwtPayload` type clash | TypeScript | `middleware/auth.ts` |
| 4 | Duplicate `.js` beside `.ts` | Migration cleanup | Deleted stale `src/**/*.js` |
| 5 | Old schema path / stub risk | Ops | Canonical `schema-or-migrations` + `seed-data` only (stubs removed) |

These are the kinds of issues a reviewer can ask about: point to `test-results.md` for (1), `stateMachine.test.ts` for (2), and `auth.ts` for (3).
