# AI Prompt Log — Implementation

Activity: Backend + frontend build, TypeScript pivot, seed identity fixes, DB runners.  
Tool: Cursor Agent.  
Related outputs: `backend/src/*`, `frontend/src/*`, `database/*`, `backend/PHASE6.md`, `frontend/PHASE7.md`

---

## Entry I1 — “Implement the plan” (first scaffold)

**Prompt:**
> Implement the plan as specified… Do NOT edit the plan file itself. Mark todos in progress; don’t stop until completed.

**AI response summary:**
- Authored `api-contract.md`, `database/schema.sql` + seed, Express CommonJS backend, Jest tests, Vite React frontend.
- Used an explicit `TRANSITIONS` map in `stateMachine` (not a switch).
- Asked for approval before installing npm dependencies (honoring kickoff rule).
- Briefly considered `cross-env` for Jest — then **removed it** because Jest already sets `NODE_ENV=test` (staying inside approved deps).

**Accepted:**
- Layered Express structure; zod validation; JWT login; ownership on updates; Supertest integration outline.
- Dropping `cross-env` without asking for a new dependency.

**Changed later:** Entire backend/frontend rewritten to TypeScript (Entry I2).

**Rejected (by me / by AI self-correction):**
- Adding unapproved packages.
- Inventing endpoints outside the draft contract.

---

## Entry I2 — Visible correction: “wait use typescript”

**Prompt:**
> wait use typescript

**Why this entry matters:** Assessment wants evidence of correcting a wrong AI direction. The first scaffold used JavaScript; I interrupted and forced TypeScript for app source on both sides.

**AI response summary:**
- Migrated backend to `.ts` with `tsx` for dev/migrate/seed and `ts-jest` for tests.
- Migrated frontend to TypeScript (Vite React TS).
- Updated Cursor rules / docs to “TypeScript only for app source.”

**Accepted:** TS + existing runtime deps (`tsx`) rather than a heavy new build pipeline.

**Changed:**
- Deleted leftover `.js` beside `.ts` under `backend/src` after discovering dual files (see Debugging log) — AI’s migration left stale JS that could be resolved incorrectly.

**Rejected:**
- Keeping dual JS+TS “for compatibility.”
- Introducing Babel/`ts-node` without need once `tsx` was chosen.

---

## Entry I3 — Visible correction: seed / login email (Alice → Aarav)

**Prompts (iteration):**
> mae login email as aatav@ttn.com instead of alice one  
> with aarav@ttn.com  
> Update login email to aarav@ttn.com (+ re-run plan todos as needed)

**AI response summary:**
- First pass risked typo `aatav@…` from my message.
- Corrected to **`aarav@ttn.com`** across seed SQL, demo login prefills, README, contract examples, tests.

**Accepted:** Admin seed user Aarav / `aarav@ttn.com` / role admin; password still `password123`.

**Rejected:** Leaving Alice as the primary demo account; shipping the `aatav` typo.

**Why:** Shows I reviewed AI output and fixed both my typo and the default Alice seed.

---

## Entry I4 — Phase 6 backend brief (state machine called out)

**Prompt (summary):**
> Phase 6 — Backend Implementation. Build ticket CRUD, comments, keyword search + status filter.  
> **State machine:** `PATCH /tickets/:id/status` — explicit map (not switch): Open→[In Progress, Cancelled], In Progress→[Resolved, Cancelled], Resolved→[Closed]; invalid → 400 naming the transition.  
> Add zod (or similar) validation + centralized error middleware.  
> Stretch: sort by priority/assignee; JWT login + protect writes; only assignee or creator can update.  
> Guidance: generate one endpoint at a time from `tasks.md` when possible — easier to review diffs.

**Stack-specific guidance I reinforced:**
- Status spaces: `"In Progress"` string (not `InProgress` camel without space) to match DB ENUM / UI.
- Do not allow `status` or `createdBy` on general update body.
- Ask before new npm packages.

**AI response summary:**
- Confirmed/aligned existing service map + controllers with the brief.
- Documented phase notes in `backend/PHASE6.md`.

**Accepted:** Ownership 403; parameterized SQL; sort allowlists.

**Rejected:** Rewriting working endpoints “for cleanliness” in one giant diff when behavior already matched the contract.

---

## Entry I5 — Phase 7 frontend brief

**Prompt (summary):**
> Build Ticket list (search, status filter, stretch sort), detail (edit fields, status buttons only for valid next transitions using the **same** map as backend, comments), create form with client validation mirroring backend, clear error states, stretch login + protected routes, API base URL via env (`VITE_API_BASE_URL`), not hardcoded.  
> Example: detail uses PATCH (not a divergent PUT), inline field errors, no generic alert-only UX.

**AI response summary:**
- Wired pages + AuthContext + Axios client + Vite proxy.
- Shared transition constants on the frontend for button enablement; still calls API for real enforcement.

**Accepted:** Env-based API URL; field-level errors; demo login prefills for examiners.

**Changed later (review):** token+user gate, 401 logout, safer localStorage hydrate (see Code Review log).

**Rejected:** Hardcoding `http://localhost:4000` in components; trusting UI-only status rules without PATCH.

---

## Entry I6 — Database phase reorganize (raw SQL)

**Prompt (summary):**
> Pick one migration approach; put files under `database/schema-or-migrations` and `database/seed-data`; write `setup-notes.md`; verify persistence story.

**AI response summary:**
- Chose raw SQL; moved DDL/seed; updated `migrate.ts` / `seed.ts` / test helpers to new paths; left stubs at old paths.

**Accepted:** Assessment folder names + sorted `*.sql` apply order.

**Rejected:** Prisma “because it’s popular”; applying stub `schema.sql` that only contains a deprecation comment.
