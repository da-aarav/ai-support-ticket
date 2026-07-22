# Requirements Analysis

## Selected Project Option

**Support Ticket Management System (Backend-heavy)** — Core + Stretch goals:

- Stretch: JWT authentication, sorting by priority/assignee, unit tests (alongside mandatory state-machine integration tests)

Primary stack: React (TypeScript), Node.js/Express (TypeScript), PostgreSQL. Primary AI tool: Cursor.

---

## My Understanding (own words)

This is an internal support-desk style app. Seeded staff users sign in, create tickets, assign them, comment on them, search/filter the list, and move each ticket through a fixed lifecycle. The hardest Core requirement is not the CRUD UI — it is enforcing a **status state machine on the backend** so illegal jumps (for example Resolved → Open) are always rejected with a clear 400, even if the UI is bypassed. Data must live in PostgreSQL so a restart does not wipe tickets. The frontend should surface backend validation and transition errors clearly. Users are seeded only; there is no signup or user-admin UI.

Stretch adds: login with JWT so routes are protected, sort controls for priority/assignee, and unit tests for the transition helper and validators in addition to the required integration tests.

---

## Functional Requirements

### Users
- FR-U1: System provides seeded users (`id`, `name`, `email`, `role`); no user create/update/delete UI.
- FR-U2 (stretch): User can log in with email/password and receive a JWT.
- FR-U3 (stretch): Authenticated identity is used for `createdBy` on tickets and comments (never taken from the client body alone).

### Tickets
- FR-T1: Create a ticket with title, description, priority, optional assignee; status defaults to `Open`.
- FR-T2: List all tickets from the database.
- FR-T3: Open a ticket detail view.
- FR-T4: Update title, description, priority, and assignee (reassign).
- FR-T5: Change status only via allowed transitions (see state machine below).
- FR-T6: Keyword search across title/description.
- FR-T7: Filter list by status.
- FR-T8 (stretch): Sort list by priority and/or assignee (and created time as default).

### Comments
- FR-C1: Add a comment to a ticket.
- FR-C2: View comments for a ticket (chronological).

### State machine (Core — judgment piece)
Allowed transitions only:

| From | To |
|------|-----|
| Open | In Progress |
| In Progress | Resolved |
| Resolved | Closed |
| Open | Cancelled |
| In Progress | Cancelled |

- FR-SM1: Valid transitions succeed and persist the new status.
- FR-SM2: Any other transition is rejected by the backend with HTTP 400 and a meaningful message.
- FR-SM3: UI only offers legal next statuses and shows backend errors if a transition fails.

### Persistence & API surface
- FR-P1: All entities persist in PostgreSQL and survive process restart.
- FR-P2: API surface is defined in `api-contract.md`; no invented endpoints.

---

## Non-Functional Requirements

- NFR-1: **Backend validation** — never trust the frontend; validate body/params/query on the server.
- NFR-2: **Meaningful errors** — consistent JSON error shape; UI shows actionable messages.
- NFR-3: **Security** — no secrets in the repo (`.env` gitignored; `.env.example` only); passwords stored hashed; JWT for protected routes (stretch).
- NFR-4: **Testability** — mandatory integration tests for the state machine; unit tests for pure transition/validation logic (stretch).
- NFR-5: **Maintainability** — clear separation (routes → controllers → services → DB); TypeScript end-to-end.
- NFR-6: **Operability** — README with migrate, seed, run, and test steps; schema/seed SQL under `/database`.
- NFR-7: **Performance (light)** — indexes on common filter columns (status, priority, assignee); adequate for small internal use.

---

## Assumptions

1. Users are internal only and pre-seeded; no self-registration or password-reset UI.
2. One shared password hash pattern for seeds is acceptable for the assessment demo.
3. Status cannot be changed via the general ticket PATCH — only via a dedicated status endpoint (clearer enforcement).
4. Comments are allowed on any existing ticket, including Closed/Cancelled (brief does not forbid it).
5. Priority values are `Low` | `Medium` | `High`; statuses match the brief exactly (including `In Progress` with a space).
6. `assignedTo` may be null (unassigned).
7. PostgreSQL is available locally; candidate provides connection via `.env`.
8. Stretch auth applies to all ticket/comment/user-list routes except login.
9. Sorting by priority means severity order (High > Medium > Low), not alphabetical.

---

## Clarifications I'd ask a product owner

1. Should commenting be blocked on Closed/Cancelled tickets, or allowed for audit notes?
2. Can an assignee be cleared (set to unassigned) after assignment?
3. Who may cancel a ticket — only the creator, any agent, or only admins?
4. Should Closed tickets be editable (title/description), or read-only after close?
5. Is there a soft-delete or archive, or is Cancelled the only “gone” path?
6. Do we need pagination for large ticket lists, or is full list OK for v1?
7. Should search be prefix-only or full substring / full-text?
8. Are roles (`agent` vs `admin`) meant to gate permissions in Core, or display-only for now?
9. Should invalid transitions be logged for audit?
10. Preferred timezone/display format for `createdAt` / `updatedAt` in the UI?

---

## Edge Cases

| Area | Edge case | Expected behavior |
|------|-----------|-------------------|
| Status | Open → Resolved / Closed | 400 invalid transition |
| Status | Resolved → Open / In Progress / Cancelled | 400 |
| Status | Closed or Cancelled → any other status | 400 (terminal) |
| Status | Same status again (Open → Open) | 400 |
| Status | Unknown status string (`Frozen`) | 400 validation |
| Status | Status field sent on general PATCH | Rejected (not an allowed update field) |
| Create | Missing title/description/priority | 400 validation |
| Create | Assignee id that does not exist | 404 |
| Update | Empty PATCH body | 400 |
| Update | Reassign to missing user | 404 |
| Detail | Unknown ticket id | 404 |
| Comments | Empty/whitespace message | 400 |
| Comments | Comment on missing ticket | 404 |
| Search | Keyword with no matches | Empty list (200), not an error |
| Filter | Status filter with no matches | Empty list |
| Auth (stretch) | Missing/invalid JWT on protected route | 401 |
| Auth (stretch) | Wrong password | 401 without leaking whether email exists |
| UI | Backend 400 on bad transition | Show error message; ticket status unchanged |
| Persist | Server restart | Tickets/comments/users still present |

---

## Out of scope (explicit)

- User management UI, registration, password reset
- Email notifications, attachments, SLA timers
- Multi-tenant orgs, public portal
- Endpoints not listed in `api-contract.md`
