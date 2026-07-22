# Data Model

## Overview

PostgreSQL relational schema. Users are **seeded only** (no user-management UI). Tickets and comments are created through the API. Persistence survives application restart.

SQL source: [`database/schema-or-migrations/001_init.sql`](database/schema-or-migrations/001_init.sql), sample data: [`database/seed-data/seed.sql`](database/seed-data/seed.sql). Setup: [`database/setup-notes.md`](database/setup-notes.md).

---

## Entity: User (seeded only)

| Field | Type | Notes |
|-------|------|-------|
| id | serial PK | |
| name | varchar(120) | Display name |
| email | varchar(255) unique | Login identifier |
| role | enum `agent` \| `admin` | Seeded; not used for fine-grained RBAC in Core |
| password_hash | varchar(255) | bcrypt; required for JWT stretch login; never returned by API |
| created_at | timestamptz | Default `now()` |

**Assessment-facing fields:** `id`, `name`, `email`, `role` (plus `password_hash` for auth implementation).

**API DTO:** `{ id, name, email, role }` — no password fields.

---

## Entity: Ticket

| Field | Type | Notes |
|-------|------|-------|
| id | serial PK | |
| title | varchar(200) | Required |
| description | text | Required |
| priority | enum `Low` \| `Medium` \| `High` | Required |
| status | enum `Open` \| `In Progress` \| `Resolved` \| `Closed` \| `Cancelled` | Default `Open` |
| assigned_to | int FK → users.id | Nullable (unassigned); ON DELETE SET NULL |
| created_by | int FK → users.id | Required; from JWT; ON DELETE RESTRICT |
| created_at | timestamptz | Default `now()` |
| updated_at | timestamptz | Updated on field/status changes |

**API DTO (camelCase):** `id`, `title`, `description`, `priority`, `status`, `assignedTo`, `createdBy`, `createdAt`, `updatedAt`.

---

## Entity: Comment

| Field | Type | Notes |
|-------|------|-------|
| id | serial PK | |
| ticket_id | int FK → tickets.id | ON DELETE CASCADE |
| message | text | Required, non-empty |
| created_by | int FK → users.id | From JWT; ON DELETE RESTRICT |
| created_at | timestamptz | Default `now()` |

**API DTO:** `id`, `ticketId`, `message`, `createdBy`, `createdAt`.

---

## Relationships

```text
users 1 ───< tickets (created_by)
users 1 ───< tickets (assigned_to)   [optional]
users 1 ───< comments (created_by)
tickets 1 ───< comments (ticket_id)
```

- Deleting a user who created tickets/comments is restricted (protect history).
- Unassigning / deleting an assignee user sets `assigned_to` to NULL.
- Deleting a ticket deletes its comments.

---

## Ticket status state machine

Written explicitly (allowed edges only). Anything else is rejected by the backend with **400**.

```text
                    ┌──────────────┐
         ┌─────────►│ In Progress  │──────────────┐
         │          └──────┬───────┘              │
         │                 │                      │
         │                 ▼                      ▼
    ┌────┴───┐       ┌──────────┐           ┌───────────┐
    │  Open  │       │ Resolved │──────────►│  Closed   │
    └────┬───┘       └──────────┘           └───────────┘
         │                 ▲
         │                 │
         │          (only from In Progress)
         │
         ▼
    ┌───────────┐
    │ Cancelled │◄──── also from In Progress
    └───────────┘
```

### Allowed transitions

| From | To |
|------|-----|
| Open | In Progress |
| In Progress | Resolved |
| Resolved | Closed |
| Open | Cancelled |
| In Progress | Cancelled |

### Terminal states

- **Closed** — no outbound transitions  
- **Cancelled** — no outbound transitions  

### Rules

- New tickets always start as **Open**.
- Same-status “transitions” (e.g. Open → Open) are invalid.
- Status is changed only via `PATCH /api/tickets/:id/status`, not via general ticket update.

---

## Stretch note (third entity)

No additional domain entity beyond User / Ticket / Comment. Stretch goals (JWT auth, sorting, unit tests) reuse these three entities; auth adds `password_hash` on User for login, not a separate table.
