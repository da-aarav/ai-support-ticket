# AI Prompt Log — Design

Activity: Design artifacts + API contract freeze before (and while refining) code.  
Tool: Cursor Agent.  
Related outputs: `design-notes.md`, `data-model.md`, `api-contract.md`, `ui-flow.md`

---

## Entry D1 — Design-on-paper brief

**Prompt (summary):**
> Design Artifacts — design on paper before generating code.  
> Write `design-notes.md` (architecture React SPA → Express REST → PostgreSQL; frontend/backend/DB design; validation; error handling; link to test strategy).  
> Write `data-model.md` with User / Ticket / Comment fields, FKs, and the explicit state machine (Open→In Progress|Cancelled, etc.).  
> Expand `api-contract.md` for every endpoint: method/path/purpose/request/response/validation/errors — including list filters, PATCH status, comments, JWT login, which routes need auth.  
> Write `ui-flow.md` for list, detail, create, comments, login screens and navigation.

**Stack-specific guidance I gave Cursor:**
- Contract is the only allowed endpoint list.
- Status changes **only** via dedicated status route; not via general ticket update body.
- Prefer consistent error shape `{ error: { message, details? } }`.
- Stretch auth is Bearer JWT; logout can be client-only if no revoke endpoint is in contract.

**AI response summary:**
- Produced layered architecture notes and ER-style relationships.
- Documented transition allow-list matching Core.
- Drafted full REST surface aligned with existing implementation direction (list query params, PATCH update + PATCH status).

**Accepted:**
- Separate status endpoint as the signature design choice.
- Seeded-only users; no user CRUD in contract.
- Frontend mirrors transition map for button enablement, but backend remains source of truth.

**Changed (iteration / correction):**
- Assessment example text sometimes said `PUT /api/tickets/:id` and `POST /api/auth/logout`.  
  **I kept / corrected to:** `PATCH` for ticket field updates (matches our contract) and **no logout endpoint** (client clears token). AI was told not to invent logout just because the example prompt mentioned it.
- Search query param named `q` (not a vague `search`) to stay consistent with validators and README.

**Rejected:**
- Adding GraphQL / websockets / “notification” entities “for completeness.”
- Documenting a third stretch entity we weren’t building.
- Soft-deletes or audit tables outside scope.

**Why it mattered:** Visible correction of the sample prompt’s PUT/logout vs our frozen PATCH/no-logout contract shows review of AI output, not blind paste.

---

## Entry D2 — Contract vs health endpoint (later design fix during review)

**Context:** Code review found `GET /api/health` implemented but not listed in the contract (“no invented endpoints”).

**Prompt / instruction (review pass):**
> Flag anything that violates cursor-rules — including undocumented routes. Prefer documenting useful ops routes over deleting them if we keep them.

**AI suggestion options:** Delete health **or** add to contract.

**Accepted:** Add `GET /api/health` to `api-contract.md` (public, no auth).

**Rejected:** Deleting a harmless health check used for local smoke tests.

---

## Entry D3 — Database approach choice (feeds design → DB phase)

**Prompt (from DB phase brief, design decision recorded here):**
> Choose migration approach — Prisma / Sequelize / Knex / raw `pg` + SQL — pick one and stick to it. Using `data-model.md`, write migrations + seed + `setup-notes.md`.

**AI response summary:** Offered ORMs; I chose **raw SQL + node-postgres** (already in stack, fewer deps, matches “ask before dependencies”).

**Accepted:** ENUMs/CHECK for status & priority; FKs for assignee/creator/comments; seed 3 users + 6 tickets covering all statuses.

**Rejected:** Prisma/Knex for this assessment (extra abstraction + dependency approval surface).

**Why:** Stack-specific constraint (minimal deps + explicit SQL examiners can read).
