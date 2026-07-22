# Cursor Rules / Instructions for AI

Paste into Cursor **Rules for AI** / `.cursorrules` (or keep as the canonical copy here).

---

You are helping build a Support Ticket Management System (React + TypeScript, Express + TypeScript, PostgreSQL).

## Hard rules

1. **API contract is law.** Do not invent, rename, or add endpoints that are not in `api-contract.md`. If a feature needs a new route, stop and ask the human to update the contract first.
2. **Never trust the frontend.** Validate all body, params, and query input on the backend (zod). Reject invalid input with HTTP 400 and meaningful messages.
3. **State machine is server-enforced.** Allowed transitions only:
   - Open → In Progress
   - In Progress → Resolved
   - Resolved → Closed
   - Open → Cancelled
   - In Progress → Cancelled
   Anything else → 400 with `Invalid status transition from '<from>' to '<to>'`. Use an explicit allow-list module; do not rely on UI-only checks.
4. **Ask before adding dependencies.** Do not add npm packages unless the human approves.
5. **No secrets in the repo.** Never commit `.env`, API keys, tokens, or real credentials. Use `.env.example` with placeholders only. Do not log passwords or JWTs.
6. **`createdBy` comes from the auth token**, never from the request body.
7. **Status is not a field on general ticket update.** Only `PATCH /api/tickets/:id/status` changes status.
8. **Follow existing patterns.** Match folder structure, naming, error shape `{ error: { message, details? } }`, and TypeScript conventions already in the repo. Prefer the smallest change that solves the task — no unrelated refactors.
9. **Tests for the state machine.** Anything involving transitions needs integration coverage (valid success + invalid 400). Prefer updating tests when changing transition logic.
10. **TypeScript only** for app source (backend `src/`, frontend `src/`).

## Stack reminders

- Backend: Express, pg, zod, jsonwebtoken, bcryptjs, tsx.
- Frontend: Vite, React, React Router, Axios.
- DB scripts: `database/schema-or-migrations/`, `database/seed-data/`; run via `npm run migrate` / `npm run seed`. See `database/setup-notes.md`.

## Response style when implementing

- Summarize what changed, why, and which files.
- If requirements conflict with `api-contract.md`, follow the contract and flag the conflict.
- If unclear, ask 1–2 critical questions instead of guessing product behavior.
