# AI Prompt Log — Debugging

Activity: Log real issues as they happened; structured write-up in `debugging-notes.md`.  
Tool: Cursor Agent + local runs (`migrate`, `jest`, `tsc`).  
Related outputs: `debugging-notes.md`, fixes in tests/config/auth/migrate paths

Assessment note: do this as issues happen, not as fiction at the end. Entries below map to bugs actually hit in this repo.

---

## Entry DBG1 — Postgres password authentication failed

**Prompt / ask:**
> migrate / seed / integration tests fail with `password authentication failed for user "postgres"`. Help investigate — is the app wrong or is my DB env wrong?

**AI response summary:**
- Traced pool to `DATABASE_URL` / `DATABASE_URL_TEST` in config.
- One-off connection probe reproduced the same error → Postgres reachable, password mismatch.
- Separated unit (pass) vs integration (env fail) in results docs.
- Pointed to `.env` fix + create `support_tickets_test`; never commit real password.

**Accepted:** Treat as environment/credentials issue; update setup notes.

**Rejected:** Hardcoding my real password into `.env.example` or README.  
**Rejected:** “Fixing” tests by pointing integration at a mocked DB that wouldn’t prove the state machine over HTTP+SQL.

**Validated:** Unit suite passes without Postgres; after local password fix, migrate/seed/integration are expected to run.

---

## Entry DBG2 — Jest `toBeInstanceOf(ApiError)` → expected undefined

**Prompt / ask:**
> After TypeScript conversion, stateMachine unit tests fail: `toBeInstanceOf` matcher error — Expected has value: undefined. What’s going on?

**AI response summary:**
- Allowed transitions still passed → throw path works.
- `ApiError` import was `undefined` under `ts-jest` interop, so matcher couldn’t run.
- Suggested asserting `statusCode === 400` and message text instead of `instanceof`.

**Accepted:** Behavior-focused assertions in `stateMachine.test.ts`.

**Rejected:** Spending time on deep Jest ESM interop just to keep `instanceof` — not the requirement under test.

**Validated:** `npx jest tests/unit/stateMachine.test.ts --runInBand` green.

---

## Entry DBG3 — TypeScript `JwtPayload` name clash

**Prompt / ask:**
> `tsc --noEmit` fails in auth middleware about JwtPayload missing name/email/role — help fix types without weakening auth.

**AI response summary:**
- Local interface named `JwtPayload` collided with `@types/jsonwebtoken`.
- Rename to `AuthTokenPayload`; narrow `decoded` safely.

**Accepted:** Rename + cast via `unknown`.

**Changed later (review):** Payload also validated with zod (stronger than cast-only).

**Rejected:** `as any` everywhere to silence `tsc`.

---

## Entry DBG4 — Stale `.js` files after TS rewrite

**Prompt / ask:**
> After “use typescript”, do we still have old `.js` sources that could be imported by mistake?

**AI response summary:**
- Glob showed paired `.js`/`.ts`; recommended delete obsolete JS under `src/`.

**Accepted:** Delete stale JS; single source of truth `.ts`.

**Rejected:** Leaving JS “just in case.”

---

## Entry DBG5 — Migration path moved; stubs could look like success

**Prompt / ask:**
> After DB folder rename, confirm migrate/seed/tests don’t apply empty stub SQL.

**AI response summary:**
- Updated runners to `schema-or-migrations` / `seed-data`.
- Left stubs with warnings; grepped docs for old paths.

**Accepted:** Canonical paths only via npm scripts.

**Rejected:** Documenting “run `psql -f database/schema.sql`” after that file became a stub.
