# Reflection

Honest post-build reflection for the Support Ticket Management System assessment (Core + Stretch). Written last on purpose — after implementation, tests, debugging, review, and docs existed to look back at.

---

## What I Built

A full-stack **Support Ticket Management System**:

- **Frontend:** React + TypeScript (Vite) — login, ticket list (search / status filter / sort / create), ticket detail (edit, reassign, status buttons for legal next states only, comments).
- **Backend:** Express + TypeScript — JWT login, zod-validated REST API per `api-contract.md`, ownership checks (creator or assignee), centralized errors.
- **Database:** PostgreSQL via raw SQL migrations + seed (`pg` runners), not an ORM.
- **Signature Core piece:** Server-enforced status state machine (`TRANSITIONS` map) — illegal jumps return `400` with a clear message even if the UI is bypassed.
- **Stretch:** JWT auth, sort by priority/assignee, unit tests alongside mandatory state-machine integration tests.
- **Process artifacts:** requirements, design, contract, test strategy/results, debugging notes, AI review notes, README/PR description, and `ai-prompts/` logs.

Seeded demo admin: `aarav@ttn.com` / `password123`.

---

## How I Used AI (across the lifecycle)

| Phase | How Cursor was used |
|-------|---------------------|
| Kickoff / Plan | Context-heavy brief (stack, entities, state machine, “don’t invent endpoints,” ask before deps). Plan mode produced a multi-file plan; I approved deps before install. |
| Requirements & planning | Pasted Phase 2 brief → `requirements-analysis.md`, acceptance checkboxes, implementation plan, Cursor workflow docs + rules text. |
| Design | Phase 3 → design notes, data model, UI flow, expanded API contract. I corrected sample-prompt drift (PUT/logout → our PATCH / client-only logout). |
| Database | Chose **raw SQL + pg** over Prisma/Knex; migrate/seed runners + setup notes; later folder rename to assessment paths. |
| Implementation | Agent executed the plan (then phase 6/7 briefs). I interrupted with **“wait use typescript”** and **seed email → aarav@ttn.com**. |
| Testing | Asked for Jest/Supertest state-machine coverage + unit validators; insisted `test-results.md` use **real** output. |
| Debugging | Shared real errors (Postgres auth, Jest `instanceof`, `JwtPayload` clash, stale `.js`, migrate path stubs). |
| Review | Explicit “senior engineer review, don’t silent-rewrite” → triage into accept/reject (`code-review-notes.md` / `review-fixes.md`). |
| Docs / prompts | README, PR description, secrets check, continuous `ai-prompts/*` logs. |

Persistent guidance lived in `tool-specific/cursor-workflow/` (especially `cursor-rules-or-instructions.md`), plus pasting `api-contract.md` / phase briefs into chat when needed.

---

## What AI Helped With Most

1. **Boilerplate and wiring** — Express layers, Vite React structure, Axios auth header, migrate/seed runners — fast once the contract was frozen.
2. **State-machine test matrix** — enumerating valid vs illegal transitions for unit + integration suites without me hand-writing every pair.
3. **Turning assessment phase checklists into concrete files** — requirements, design, strategy docs that match the rubric’s expected filenames.
4. **Review pass as a second set of eyes** — caught insecure JWT default, non-strict zod, frontend auth-gate gaps I might have shipped.
5. **Explaining DB ops** — migrate vs seed vs connection pool when I was unclear what those commands actually do.

---

## What AI Got Wrong

1. **Started in JavaScript** despite a TypeScript-preferring assessment stack — I had to stop it with “wait use typescript,” then clean up leftover `.js` beside `.ts`.
2. **Suggested or implied extra surface area** — e.g. sample prompts mentioned `PUT` and logout endpoints; without pushback the contract would have drifted.
3. **Over-eager production hardening in review** — row locks, httpOnly cookies, log sanitization — fine ideas for prod, wrong for this assessment’s scope and JWT Bearer contract.
4. **Could not distinguish “tests wrong” from “Postgres password wrong”** until I forced an honest read of the failure — easy to “fix” the wrong layer if you only trust the first diagnosis.
5. **First seed identity defaults (Alice)** and a typo path (`aatav`) needed human correction to `aarav@ttn.com`.
6. **Ideal “one endpoint at a time”** vs reality: early Agent runs implemented large chunks of the plan in one go — reviewable, but harder than the workflow I claimed I wanted. I tightened later with phase briefs and review triage.

---

## How I Validated AI Output

- **Contract check:** every route against `api-contract.md` (including documenting `/health` instead of leaving an undocumented route).
- **Typecheck / build:** `npx tsc --noEmit` (backend), frontend production build after review fixes.
- **Unit tests:** state machine + zod — run locally; assert behavior (`statusCode` / messages), not flaky `instanceof` across Jest.
- **Integration tests:** written and attempted; failures logged honestly as Postgres credential/env issues in `test-results.md` / `debugging-notes.md` — not rewritten as “all green.”
- **Manual reasoning:** ownership 403, `createdBy` from JWT only, status not on general PATCH body.
- **Review triage:** accepted security/validation fixes; explicitly rejected out-of-scope suggestions with reasons.
- **Secrets:** `.env` gitignored; only `.env.example` as templates; no real passwords in docs.

---

## What I’d Improve Next

1. Put **TypeScript + raw SQL + contract-first** in the *first* prompt so there is no JS detour.
2. Truly feed **one task from `tasks.md` at a time** for implementation diffs (closer to what I wrote in Phase 1 than what the first Agent run did).
3. Fix local Postgres credentials earlier so integration suite evidence is green, not only unit + documented blocker.
4. Add a thin E2E or Playwright smoke for login → create → legal transition (still keep backend as source of truth).
5. Start `ai-prompts/*.md` on day one instead of consolidating from the transcript at the documentation phase.
6. Consider a tiny CI job: unit always; integration against a service container Postgres.

---

## Reusable Workflow (prompts / rules / specs I’d reuse)

| Artifact | Reuse how |
|----------|-----------|
| `tool-specific/cursor-workflow/cursor-rules-or-instructions.md` | Paste into Cursor Rules — contract is law, backend validation, ask before deps, no secrets, smallest change. |
| `api-contract.md` pattern | Freeze endpoints before Agent implements; forbid invented routes. |
| Phase kickoff prompts | Context-rich briefs (entities + state machine + error rules), not one-liners. |
| “Review as senior engineer — explain, don’t silent rewrite” | Forces triage docs and visible rejects. |
| `test-strategy.md` + paste **actual** Jest output | Stops aspirational test write-ups. |
| Debugging template | Problem / Investigated / AI helped / Validated / Final fix. |
| `ai-prompts/` per activity | Accepted / changed / rejected + why — evidence of judgment. |

**Personal rule I’d keep:** AI proposes; I own contract freeze, dependency approval, credential handling, and accept/reject on review.
