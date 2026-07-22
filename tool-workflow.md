# Tool Workflow

Phase 1 answers, **revisited after the build** so they match what I actually did (not only what I intended).

---

## 1. Primary AI tool used

**Cursor** — primary AI tool for the whole assessment.

- **Plan mode:** initial greenfield plan (contract → DB → backend → tests → frontend → docs) and dependency list for approval.
- **Agent mode:** implementing the plan and later phase briefs (backend, frontend, testing, review fixes, documentation).
- **Chat / Ask-style turns:** explaining migrate/seed/DB flow, debugging errors, iterating on seed email (`aarav@ttn.com`), and the TypeScript correction.

Stack delivered with Cursor’s help: React + TypeScript, Express + TypeScript, PostgreSQL, Jest + Supertest, JWT.

---

## 2. How I provide project context to the tool

- **Persistent rules text:** `tool-specific/cursor-workflow/cursor-rules-or-instructions.md` (stack, state machine, “never invent endpoints,” backend validation, ask before deps, no secrets, TypeScript-only app source). I treat this as the canonical Rules-for-AI content (there is no separate root `.cursorrules` file in the repo — the workflow copy *is* the rules source).
- **Frozen specs pasted or referenced in chat:** especially `api-contract.md`, plus `data-model.md` / phase briefs when the task needed them.
- **Kickoff context:** long prompts with entities, allowed transitions, and hard rules (not one-liners) — see `ai-prompts/starting.md` and `ai-prompts/planning.md`.
- **Task list:** `tool-specific/cursor-workflow/tasks.md` / `spec.md` as the intended “one task at a time” feed (aspiration vs early bulk Agent run — see §5).

---

## 3. How I use AI for requirement analysis

I paste the assessment Core brief into Cursor and ask it to help break work into functional requirements, non-functional requirements, assumptions, edge cases (illegal transitions, empty search, comment on missing ticket, etc.), and product-owner questions.

I then rewrite into **my own words** in `requirements-analysis.md` and keep `acceptance-criteria.md` as unchecked boxes until verification. I do not ship the first AI draft unchanged.

---

## 4. How I use AI for planning and design

- **Planning:** Plan mode (or an explicit plan ask) for multi-file scope; I review steps, approve dependencies, then allow execution.
- **Design:** Phase 3 prompts for `design-notes.md`, `data-model.md`, `ui-flow.md`, and expanding `api-contract.md`.
- **Human corrections that mattered:** sample text said `PUT` / logout endpoint — I kept **`PATCH` for ticket updates** and **client-side logout only** so the contract stayed honest. Chose **raw SQL + `pg`**, not Prisma/Knex, to limit dependencies.

---

## 5. How I use AI for code generation

**Intended workflow:** generate one endpoint or component at a time from `tasks.md` so each diff is easy to review.

**What actually happened:** the first “implement the plan” Agent run scaffolded large pieces of the API, tests, and UI in one pass. That was faster but harder to review line-by-line. Later I steered with narrower phase prompts (backend state-machine emphasis, frontend detail page, review fixes only).

**Visible corrections I forced:**
- “wait use typescript” after a JavaScript scaffold.
- Seed/login identity → `aarav@ttn.com` (not Alice; not the `aatav` typo).
- Delete leftover `.js` beside `.ts` after the migration.

I still require: ask before new npm packages; no endpoints outside `api-contract.md`.

---

## 6. How I validate AI-generated code

1. **Run tools:** backend `tsc`, unit tests (`npm run test:unit`), frontend build; attempt full `npm test` when Postgres credentials work.
2. **Read the failure honestly:** integration failures here were `password authentication failed for user "postgres"` — env/credentials, not a broken state-machine assertion (`test-results.md`, `debugging-notes.md`).
3. **Diff / contract skim:** validation, auth on writes, `createdBy` from JWT, status only via `/status`, error JSON shape.
4. **Do not accept “it compiled” as sufficient** — e.g. Jest `toBeInstanceOf(ApiError)` looked plausible but broke under `ts-jest`; I changed assertions to status/message behavior.

---

## 7. How I use AI for testing

I ask Cursor to write:

- **Mandatory:** Supertest integration tests for every valid transition and multiple illegal ones → `400`.
- **Stretch:** unit tests for the transition map and zod validators; edge cases (bad IDs, missing fields, comment on nonexistent ticket).

I run the suites myself and check assertions match the requirement. I document **actual** Jest output in `test-results.md`, including red runs caused by DB auth — I do not invent a green report.

---

## 8. How I use AI for debugging

When something breaks, I paste the error + relevant files, get a diagnosis, then confirm the root cause before applying a fix.

Real cases: Postgres password mismatch; Jest/`ApiError` interop; `JwtPayload` name clash with `@types/jsonwebtoken`; stale JS after TS rewrite; migrate path pointing at stub SQL after the DB folder rename. Logged in `debugging-notes.md` and `ai-prompts/debugging.md`.

---

## 9. How I use AI for code review

I explicitly ask for a senior-engineer review (security, validation, auth gaps, contract violations) with **explain + suggest, don’t silent-rewrite**.

I decide what to apply. Accepted examples: require `JWT_SECRET`/`DATABASE_URL`, zod `.strict()`, JWT claim parsing, LIKE escape, frontend token+user gate, global 401 logout. Rejected examples: row-level locks, httpOnly cookie rewrite, removing demo login prefills — with reasons in `code-review-notes.md` / `review-fixes.md`.

---

## 10. What I avoid sharing with AI tools

- Real production secrets, private keys, customer data, or company-confidential material.
- For this project: I keep real DB passwords in local `backend/.env` (gitignored). Chat and docs use `.env.example` placeholders and synthetic seed users only.
- I do not paste the contents of a filled `.env` into prompts or commit it.

---

## 11. How I’d reuse this workflow in a real project

Keep the same core pattern, with lessons from this build baked in:

1. **Rules file first** (contract, validation, deps, secrets, language).
2. **Spec / API contract freeze** before Agent implements.
3. **Smaller Agent batches** than this project’s first pass (closer to one task at a time).
4. **State critical invariants in the prompt** (e.g. transition map) so they aren’t UI-only.
5. **AI as reviewer with mandatory reject reasons.**
6. **Tests + honest results** (unit always; integration against a real or container DB).
7. **Prompt log as you go** (`ai-prompts/`) — don’t reconstruct only at the end.

Full narrative: `reflection.md`. Condensed: `final-ai-usage-summary.md`.
