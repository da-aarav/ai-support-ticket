# UI Flow

## Screens

| Screen | Route | Auth required | Purpose |
|--------|-------|---------------|---------|
| Login | `/login` | No | Sign in with seeded credentials (JWT) |
| Ticket list | `/tickets` | Yes | Browse, search, filter, sort, create tickets |
| Ticket detail | `/tickets/:id` | Yes | View/edit ticket, change status, comments |
| Create ticket | *(panel on list)* | Yes | Inline create form on the list screen (not a separate route) |
| Comment thread | *(section on detail)* | Yes | List + add comments on the detail screen |

Unknown routes redirect to `/tickets` (then to `/login` if unauthenticated).

---

## Navigation map

```text
                    ┌────────────┐
                    │   Login    │
                    │  /login    │
                    └─────┬──────┘
                          │ success (store JWT)
                          ▼
                    ┌────────────┐
         ┌─────────►│ Ticket     │◄────────┐
         │          │ List       │         │
         │          │ /tickets   │         │
         │          └─────┬──────┘         │
         │                │ click row      │ Back link
         │                ▼                │
         │          ┌────────────┐         │
         │ logout   │ Ticket     │─────────┘
         │          │ Detail     │
         └──────────│ /tickets/:id│
                    └────────────┘
```

---

## Screen details

### 1. Login (stretch)

- Fields: email, password (demo defaults may be prefilled, e.g. `aarav@ttn.com`).
- On success → navigate to **Ticket list**.
- On failure → show backend error (e.g. invalid credentials).
- If already logged in → redirect to **Ticket list**.

### 2. Ticket list

- Header: brand link, signed-in name/role, **Log out** (clears token → Login).
- **New ticket** toggles the create form on the same page.
- Filters/search:
  - Keyword search (`q`)
  - Status filter
  - Priority / assignee filters (stretch)
  - Sort by created / priority / assignee (stretch)
- Table rows → navigate to **Ticket detail**.
- Empty search/filter → “No tickets found” (not an error).

### 3. Create ticket (on list)

- Fields: title, description, priority, optional assignee (from `GET /api/users`).
- Submit → `POST /api/tickets` → refresh list; show validation errors if 400.

### 4. Ticket detail

- **Back to tickets** → list.
- Read-only summary: title, description, badges, assignee, creator, timestamps.
- **Edit ticket** → inline form for title, description, priority, assignee → `PATCH /api/tickets/:id`.
- **Change status:** buttons for **legal next states only** → `PATCH /api/tickets/:id/status`.
  - Illegal attempts (if forced) show backend 400 message; status unchanged.
  - Terminal Closed/Cancelled → message that no further transitions exist.
- **Comment thread:** chronological list + textarea → `POST .../comments`.

---

## Primary user journeys

### A. Create and progress a ticket

1. Login → List  
2. New ticket → fill form → Create  
3. Open detail → Start **In Progress** → **Resolved** → **Closed**  
4. Optionally cancel from Open or In Progress instead  

### B. Search and filter

1. List → type keyword / pick status → list updates  
2. Open a matching ticket or see empty state  

### C. Comment and reassign

1. Detail → Edit → change assignee → Save  
2. Add comment → appears in thread  

### D. Logout

1. Header **Log out** → token cleared → Login screen  

---

## Error display (all screens)

Failed API calls show an alert with `error.message` from the backend (validation, illegal transition, 401/404). The UI does not invent alternate status rules; it only mirrors the allow-list for button enablement.
