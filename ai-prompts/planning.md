# AI Prompt Log — Planning

Activity: Requirement analysis, acceptance criteria, implementation plan, and Cursor workflow artifacts.  
Tool: Cursor Agent.  
Related outputs: `requirements-analysis.md`, `acceptance-criteria.md`, `implementation-plan.md`, `tool-specific/cursor-workflow/*`, `ai-prompts/starting.md`

---

## Entry P1 — Greenfield kickoff (context-setting, not a one-liner)

**When:** Early session (before formal Phase 2 folder artifacts)

**Prompt (summary / key text):**
> We are building a Support Ticket Management System.  
> Stack: React (frontend), Node.js + Express (backend), PostgreSQL.  
> Entities: User (seeded only), Ticket (…), Comment (…).  
> Ticket status must follow this state machine and nothing else: Open→In Progress, In Progress→Resolved, Resolved→Closed, Open→Cancelled, In Progress→Cancelled. Reject any other transition on the backend with 400.  
> Rules: validate all input on the backend, never trust the frontend; meaningful errors; integration tests for the state machine; do not invent endpoints that aren't in `api-contract.md`; ask me before adding new dependencies.

**AI response summary:**
- Inspected workspace (essentially empty aside from `candidate-info.md`).
- Flagged that `api-contract.md` did not exist yet — conflicted with “don’t invent endpoints.”
- Asked clarifying questions: draft the contract vs wait for me to provide it; Core-only vs Core+Stretch.
- Produced an implementation plan with proposed dependencies (express, pg, zod, jwt, bcryptjs, jest, vite/react, etc.) for approval before install.

**Accepted:**
- Draft `api-contract.md` first, then treat it as law.
- Core + Stretch (JWT, sorting, unit tests).
- Explicit transition **map** (not UI-only enforcement).
- Ask-before-deps rule retained.

**Changed / steered:**
- Later corrected stack language to **TypeScript** for both sides (see Implementation log) — this kickoff said “React / Node” without TS; I forced TS mid-build.

**Rejected:**
- Jumping straight into scaffolding without an approved contract.
- Silent `npm install` of packages I hadn’t approved in the plan.

**Why it mattered:** Forced the AI to treat the empty contract as a blocker instead of inventing routes — exactly the assessment’s judgment test.

---

## Entry P2 — Formal Phase 2 brief (own-words + checkboxes + plan)

**Prompt (adapted from assessment + pasted Core brief):**
> PHASE 2 | Requirement Analysis & Planning — understand before you build.  
> Produce `requirements-analysis.md` covering: Selected Project Option, My Understanding (own words), Functional / Non-Functional requirements, Assumptions, Clarifications for a product owner, Edge Cases.  
> Produce `acceptance-criteria.md` as checkboxes for Core, Validation, Error Handling, Testing, Documentation (tick in Phase 13).  
> Produce `implementation-plan.md`: Overview, Task Breakdown, Milestones, AI Usage Plan, Risks, Mitigation.  
> Also Cursor workflow under `tool-specific/cursor-workflow/`: project-context, spec, tasks, acceptance-criteria copy, cursor-rules-or-instructions.  
> Example guidance given to Cursor: break the brief into FRs/NFRs/assumptions/edge cases (comment on closed ticket, empty search, invalid transitions) and PO questions specific to ticketing — not generic SaaS fluff.

**AI response summary:**
- Wrote the five planning docs from the brief + prior kickoff decisions.
- Cursor rules encoded: contract is law, backend validation, state-machine allow-list, no secrets, `createdBy` from JWT, status only via `/status`, ask before deps, TypeScript-only app source.
- `tasks.md` ordered so Agent could be fed one task at a time later.

**Accepted:**
- Stretch scoped as JWT + sort + unit tests (not every stretch idea in `candidate-info.md`).
- Edge cases called out: illegal transitions, comment on missing ticket, empty search, ownership 403, terminal statuses.

**Changed:**
- Aligned seed admin identity with later correction to `aarav@ttn.com` (not Alice) once that decision landed.
- Kept acceptance criteria **unchecked** until Phase 13 verification (AI sometimes wants to tick them early — rejected).

**Rejected:**
- Expanding scope to user-management UI, email notifications, or pagination in the plan.
- Inventing a logout API in the plan when stretch is client-side JWT clear only (locked later in design/contract).

**Why it mattered:** Separated “what we understand” from “what we will code,” and gave Cursor a durable rules file to reduce drift.

---

## Entry P3 — Iteration: “why these setup commands?” (learning, not implement)

**Prompt:**
> why need to run this, what each is doing  
> `cd backend && cp .env.example .env && npm install && npm run migrate && npm run seed && npm run dev`  
> `cd frontend && npm install && npm run dev`

**Follow-ups (same thread):**
> where this migrate thing will create file, not getting what exactly will happen with migrate and seed  
> explain me full flow… I am new to db… role of migrate / seed / connection

**AI response summary:**
- Explained each step: copy env → install → apply SQL schema → insert seed rows → start API; then Vite SPA + proxy.
- Clarified migrate does **not** invent a mystery file in the project root — it **executes** SQL already in `database/` against Postgres via `DATABASE_URL`.
- Walked connection pool → tables → seed users/tickets → API reads same DB.

**Accepted:** Mental model that Postgres holds truth; migrate/seed are runners, not “generators” of the app schema from nothing.

**Changed:** Later DB phase moved SQL into `schema-or-migrations/` / `seed-data/` and we updated runners + docs so this explanation stayed accurate.

**Rejected:** N/A (educational). Did **not** ask AI to “just run migrate for me and hide the details” — I needed to understand ops for the assessment write-up.

---

## Planning — what I would do differently next time

- Paste the TypeScript requirement in the **first** context prompt (avoid a JS scaffold detour).
- Start `ai-prompts/planning.md` on day one of Phase 2 (this file now backfills continuous chat into the required folder structure).
