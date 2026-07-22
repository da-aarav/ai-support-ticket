# AI Prompt Log — Testing

Activity: Mandatory state-machine integration tests + stretch unit/edge tests + test docs.  
Tool: Cursor Agent.  
Related outputs: `backend/tests/**`, `test-strategy.md`, `test-results.md`

---

## Entry T1 — Testing phase brief (mandatory + stretch)

**Prompt (summary):**
> next phase — Testing  
> **Mandatory:** Jest + Supertest integration tests proving the state machine — every valid transition succeeds; every invalid rejected with correct error.  
> **Stretch:** unit tests for transition map and/or validation in isolation; edge/failure tests (missing fields, bad IDs, comment on nonexistent ticket, filter with no matches).  
> Organize under `tests/`.  
> Write `test-strategy.md` (scope, unit, component, API/integration, edge, what’s not covered and why).  
> Write `test-results.md` with **actual** run output (pass/fail counts), not aspirational descriptions.  
> Example Cursor prompt: cover all five valid transitions with 200; at least four invalid (Open→Closed, Closed→Open, Resolved→In Progress, …) with 400; use test DB / cleanup so seed isn’t polluted; add unit tests with no DB.

**Stack-specific guidance:**
- Use `DATABASE_URL_TEST` and `support_tickets_test`.
- Run integration `--runInBand`.
- Unit suite must run without Postgres.

**AI response summary:**
- Expanded / aligned integration suites for status lifecycle + illegal transitions + auth rejection.
- Unit suites for `stateMachine` and zod schemas.
- Wrote strategy + results docs from real Jest output.

**Accepted:**
- Truncate tickets/comments between tests; apply schema in `beforeAll`.
- Separate `npm run test:unit` vs full `npm test`.

**Changed:**
- After TS migration, fixed unit assertions that broke under `ts-jest` (see Debugging) — tests still cover behavior, not constructor identity.
- After review, added unit cases for `.strict()` rejecting `status` on create/update.

**Rejected:**
- Claiming “all green” when integration failed on Postgres password auth — results doc records **honest** failure reason (env), not fake passes.
- Skipping mandatory invalid-transition cases because “UI won’t show them.”

**Why it mattered:** Examiners want proof you ran tests and understood failures vs assertion bugs.

---

## Entry T2 — Iteration: interpret a red suite correctly

**Prompt / situation (tied to debugging):**
> Full `npm test` shows dozens of failures — are my state machine tests wrong?

**AI response summary:**
- Differentiated: unit 32/32 (later 34/34) pass without DB; integration all fail in `beforeAll` with `password authentication failed for user "postgres"`.
- Not an assertion regression — environment credentials.

**Accepted:** Document in `test-results.md` section for env failure; keep writing tests as if DB works.

**Rejected:** Weakening integration tests to skip when DB is down (would hide mandatory tier). Prefer documenting blocker + candidate fix `.env`.

---

## Entry T3 — What we intentionally did not test (documented)

Captured in `test-strategy.md` / prompted during strategy write-up:

**Not covered (and why):**
- React component / E2E UI tests — stretch not chosen; backend owns the hard rules.
- Load/concurrency race on status — rejected as review hardening without a failing test.
- Real email delivery / multi-tenant isolation — out of scope.

**Accepted as a conscious gap** so the submission doesn’t pretend full coverage.
