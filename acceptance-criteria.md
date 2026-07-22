# Acceptance Criteria

Checkboxes to tick off in Phase 13 (Verification). Leave unchecked until verified.

---

## Core

- [ ] AC-C1: A user can create a ticket via the UI (title, description, priority, optional assignee); new tickets start as `Open`.
- [ ] AC-C2: A user can view all tickets loaded from the database on the list page.
- [ ] AC-C3: A user can open a ticket detail view for a specific ticket.
- [ ] AC-C4: A user can update ticket fields (title, description, priority) and reassign (`assignedTo`).
- [ ] AC-C5: A user can add comments to a ticket and see them listed.
- [ ] AC-C6: Status changes only through valid transitions; invalid transitions are rejected by the backend (400) and shown clearly in the UI.
- [ ] AC-C7: Keyword search (`q`) and status filter work on the ticket list.
- [ ] AC-C8: Data remains available after backend/frontend restart (PostgreSQL persistence).
- [ ] AC-C9: Backend validation prevents invalid records (missing required fields, bad enums, etc.).
- [ ] AC-C10: No secrets committed to the repo (`.env` not tracked; `.env.example` only).
- [ ] AC-C11: State-machine integration tests pass (valid transitions succeed; invalid ones return 400).

### State machine (detail under Core)

- [ ] AC-SM1: Open → In Progress succeeds.
- [ ] AC-SM2: In Progress → Resolved succeeds.
- [ ] AC-SM3: Resolved → Closed succeeds.
- [ ] AC-SM4: Open → Cancelled succeeds.
- [ ] AC-SM5: In Progress → Cancelled succeeds.
- [ ] AC-SM6: Illegal transitions (e.g. Open → Resolved, Resolved → Open, Closed → anything) return 400 with a meaningful message.

---

## Validation

- [ ] AC-V1: Create ticket requires non-empty title, description, and valid priority.
- [ ] AC-V2: Update ticket requires at least one allowed field; status is not updatable via general PATCH.
- [ ] AC-V3: Status change body requires a valid status enum value.
- [ ] AC-V4: Comment requires non-empty message.
- [ ] AC-V5: Query params for list (status, priority, sortBy, order, assignedTo) reject invalid values with 400.
- [ ] AC-V6: Non-existent ticket or assignee yields 404 with a clear message.
- [ ] AC-V7: Login (stretch) rejects malformed email/password body with 400.

---

## Error Handling

- [ ] AC-E1: API errors use a consistent shape: `{ error: { message, details? } }`.
- [ ] AC-E2: Invalid status transitions return 400 with message like `Invalid status transition from 'X' to 'Y'`.
- [ ] AC-E3: Missing/invalid JWT on protected routes returns 401 (stretch).
- [ ] AC-E4: UI displays backend error messages for failed create/update/status/comment/login actions.
- [ ] AC-E5: Search/filter with zero results shows an empty state, not a crash or fake error.

---

## Testing

- [ ] AC-T1: Integration tests cover the happy-path lifecycle Open → In Progress → Resolved → Closed.
- [ ] AC-T2: Integration tests cover Open → Cancelled and In Progress → Cancelled.
- [ ] AC-T3: Integration tests assert multiple illegal transitions return 400.
- [ ] AC-T4: Integration tests cover auth rejection for missing/invalid token (stretch).
- [ ] AC-T5: Unit tests cover the pure state-machine allow/deny map (stretch).
- [ ] AC-T6: Unit tests cover zod validators for create/update/login/comment/query (stretch).
- [ ] AC-T7: Test instructions and `DATABASE_URL_TEST` usage are documented in README.

---

## Documentation

- [ ] AC-D1: `api-contract.md` lists all implemented endpoints and is the source of truth (no extras).
- [ ] AC-D2: `README.md` covers setup, migrate, seed, run, test, and seeded credentials.
- [ ] AC-D3: `.env.example` exists for backend (and frontend if needed); no real secrets in git.
- [ ] AC-D4: Phase 2 artifacts exist: `requirements-analysis.md`, `acceptance-criteria.md`, `implementation-plan.md`.
- [ ] AC-D5: Cursor workflow artifacts exist under `tool-specific/cursor-workflow/`.

---

## Stretch (in scope for this candidate)

- [ ] AC-X1: JWT login works with seeded user `aarav@ttn.com` (or documented seed email).
- [ ] AC-X2: Ticket list supports sort by priority and assignee.
- [ ] AC-X3: Unit tests run and pass without requiring a live DB for pure logic tests.
