# Final AI Usage Summary

Condensed, honest account of how Cursor was used on the Support Ticket Management System (Core + Stretch). Primary tool for the whole lifecycle: **Cursor** (Plan for the initial system plan; Agent for implementation and phase work; chat for explanations, debugging, and review).

---

## In one paragraph

I used Cursor to accelerate scaffolding, docs, tests, and a structured code review, while keeping human ownership of the API contract, dependency approvals, TypeScript/stack corrections, seed identity (`aarav@ttn.com`), Postgres credentials, and which review suggestions to ship. AI was strongest at boilerplate, transition test matrices, and spotting validation/auth gaps; weakest when it defaulted to JavaScript, drifted toward sample-prompt endpoints (PUT/logout), or suggested production hardening outside assessment scope. Validation meant running `tsc`/unit tests, attempting integration tests and documenting real env failures, checking routes against `api-contract.md`, and writing accept/reject notes — not accepting output because it “looked fine.”

---

## By lifecycle stage

| Stage | AI role | Human role |
|-------|---------|------------|
| Requirements / planning | Draft FR/NFR, edge cases, plans, Cursor workflow files | Edit into own words; freeze scope (Core + Stretch) |
| Design / contract | Draft design notes, data model, UI flow, API contract | Correct PUT→PATCH, no invented logout; freeze contract |
| DB | Propose approaches; write SQL + setup notes | Chose raw `pg` SQL; fix paths after folder rename |
| Implementation | Scaffold API + SPA; state machine map; auth | Forced TypeScript; fixed seed email; approved deps |
| Testing | Write Jest unit + Supertest integration | Ran tests; recorded real pass/fail; fixed assertion style |
| Debugging | Diagnose Postgres, Jest, TS, stale JS, migrate stubs | Confirmed root cause; refused fake “all green” |
| Review | Senior-engineer pass with severity | Accepted security/validation fixes; rejected row locks, cookie auth, etc. |
| Docs / prompts | README, PR description, prompt logs | Secrets check; honesty about limitations |

---

## What worked

- Context-rich prompts (state machine + “don’t invent endpoints” + ask before deps).
- Persistent rules text under `tool-specific/cursor-workflow/`.
- Using AI as a **reviewer** with mandatory reject reasons.
- Separating unit tests (always runnable) from integration (needs real Postgres).

## What didn’t / needed correction

- First scaffold in **JavaScript** → corrected mid-stream to TypeScript; deleted leftover `.js`.
- Early **bulk** Agent implementation vs the preferred one-task-at-a-time workflow.
- Integration suite blocked by **Postgres password** mismatch — documented, not papered over.
- Review suggestions that would change the auth contract or over-scope the assessment.

## Evidence elsewhere in the repo

- Prompt detail: `ai-prompts/*.md`
- Review judgment: `code-review-notes.md`, `review-fixes.md`
- Failures and fixes: `debugging-notes.md`, `test-results.md`
- Longer narrative: `reflection.md`
- Phase 1 workflow (updated to match reality): `tool-workflow.md`

## Bottom line

AI was a force multiplier for speed and coverage, not a substitute for engineering judgment. The grade-worthy parts — state machine on the server, contract discipline, honest tests, and rejecting bad suggestions — stayed human-owned.
