# API Contract

Single source of truth for the Support Ticket Management System API.  
**Do not invent endpoints that are not listed here.**

- Base URL: `/api`
- Content-Type: `application/json`
- Auth: `Authorization: Bearer <jwt>` on all routes **except** `POST /api/auth/login` and `GET /api/health`

### Health check

`GET /api/health` — unauthenticated liveness probe. Response `200`: `{ "status": "ok" }`. Not a business endpoint; documented so it is not an “invented” route.

### Error shape (all errors)

```json
{
  "error": {
    "message": "Human readable message",
    "details": [{ "path": "field", "message": "why it failed" }]
  }
}
```

`details` is optional (mainly zod validation).

### Status codes

| Code | Meaning |
|------|---------|
| 200 | Read / update OK |
| 201 | Created |
| 400 | Validation failure or illegal status transition |
| 401 | Missing/invalid token or bad credentials |
| 403 | Authenticated but not allowed (not creator/assignee) |
| 404 | Resource not found |

### Enums

- `priority`: `Low` | `Medium` | `High`
- `status`: `Open` | `In Progress` | `Resolved` | `Closed` | `Cancelled`
- `role`: `agent` | `admin`

### State machine (enforced on status endpoint)

- Open → In Progress  
- In Progress → Resolved  
- Resolved → Closed  
- Open → Cancelled  
- In Progress → Cancelled  

Any other transition → **400**.

---

## Auth

### Which routes require auth?

| Requires JWT? | Routes |
|---------------|--------|
| No | `POST /api/auth/login` |
| Yes | Everything else under `/api` (users, tickets, comments) |

**Logout:** No server endpoint. Client clears `localStorage` token/user (SPA logout). A `POST /api/auth/logout` is intentionally **not** in this contract (stateless JWT).

---

### POST /api/auth/login

| | |
|--|--|
| **Purpose** | Authenticate a seeded user; return JWT + user profile |
| **Auth** | None |

**Request**

```json
{ "email": "aarav@ttn.com", "password": "password123" }
```

**Validation rules**

- `email`: required, valid email string  
- `password`: required, non-empty string  

**Response `200`**

```json
{
  "token": "<jwt>",
  "user": { "id": 1, "name": "Aarav", "email": "aarav@ttn.com", "role": "admin" }
}
```

**Error responses**

- `400` — validation failed  
- `401` — invalid email or password  

---

## Users

### GET /api/users

| | |
|--|--|
| **Purpose** | List seeded users (assignee dropdown) |
| **Auth** | Required |

**Request:** none (no body)

**Response `200`**

```json
[
  { "id": 1, "name": "Aarav", "email": "aarav@ttn.com", "role": "admin" },
  { "id": 2, "name": "Bob", "email": "bob@example.com", "role": "agent" }
]
```

**Error responses**

- `401` — missing/invalid token  

---

## Tickets

### GET /api/tickets

| | |
|--|--|
| **Purpose** | List tickets with optional search, filters, and sort |
| **Auth** | Required |

**Query parameters (all optional)**

| Param | Purpose |
|-------|---------|
| `q` | Keyword search (case-insensitive) on title **and** description *(assessment “search”; named `q` in this contract)* |
| `status` | Filter by status enum |
| `priority` | Filter by priority enum **(stretch)** |
| `assignedTo` | Filter by assignee user id **(stretch)** |
| `sortBy` | `priority` \| `assignee` \| `createdAt` (default `createdAt`) **(stretch)** |
| `order` | `asc` \| `desc` (default `desc`) **(stretch)** |

When `sortBy=priority`, order is by severity: High > Medium > Low.

**Validation rules**

- Each provided query value must match its enum / positive integer rules; invalid → `400`

**Response `200`:** array of ticket objects (see shape below). Empty array if no matches.

**Error responses**

- `400` — invalid query  
- `401` — unauthorized  

---

### POST /api/tickets

| | |
|--|--|
| **Purpose** | Create a ticket; status defaults to `Open`; `createdBy` from JWT |
| **Auth** | Required |

**Request**

```json
{
  "title": "Cannot log in",
  "description": "Login button does nothing",
  "priority": "High",
  "assignedTo": 2
}
```

**Validation rules**

- `title`: required, trimmed, 1–200 chars  
- `description`: required, trimmed, non-empty  
- `priority`: required, enum  
- `assignedTo`: optional, positive int or `null`  

**Response `201`:** ticket object

**Error responses**

- `400` — validation failed  
- `401` — unauthorized  
- `404` — assignee user not found  

---

### GET /api/tickets/:id

| | |
|--|--|
| **Purpose** | Get one ticket by id |
| **Auth** | Required |

**Validation rules**

- `id`: positive integer  

**Response `200`:** ticket object

**Ticket object shape**

```json
{
  "id": 1,
  "title": "Cannot log in",
  "description": "Login button does nothing",
  "priority": "High",
  "status": "Open",
  "assignedTo": 2,
  "createdBy": 1,
  "createdAt": "2026-01-01T00:00:00.000Z",
  "updatedAt": "2026-01-01T00:00:00.000Z"
}
```

**Error responses**

- `400` — invalid id  
- `401` — unauthorized  
- `404` — ticket not found  

---

### PATCH /api/tickets/:id

| | |
|--|--|
| **Purpose** | Update editable fields (title, description, priority, assignee). **Does not** change status. Only the ticket **creator** or current **assignee** may update. |
| **Auth** | Required |

> Assessment briefs sometimes say `PUT`. This API uses **`PATCH`** (partial update). Status changes use the dedicated status endpoint below.

**Request** (all fields optional; **at least one** required)

```json
{
  "title": "New title",
  "description": "New description",
  "priority": "Medium",
  "assignedTo": 3
}
```

**Validation rules**

- At least one of: `title`, `description`, `priority`, `assignedTo`  
- `status` is **not** allowed here (unknown fields cause validation failure / empty refine)  
- Same field rules as create where present  

**Response `200`:** updated ticket object

**Error responses**

- `400` — validation / no fields  
- `401` — unauthorized  
- `403` — caller is neither creator nor assignee  
- `404` — ticket or assignee not found  

---

### PATCH /api/tickets/:id/status

| | |
|--|--|
| **Purpose** | Transition ticket status; **enforces the state machine**. Only creator or assignee may transition. |
| **Auth** | Required |

**Request**

```json
{ "status": "In Progress" }
```

**Validation rules**

- `status`: required, must be a valid status enum  
- Transition must be in the allow-list (see state machine above)  

**Response `200`:** updated ticket object

**Error responses**

- `400` — invalid status value **or** illegal transition, e.g. `Invalid status transition from 'Resolved' to 'Open'`  
- `401` — unauthorized  
- `403` — caller is neither creator nor assignee  
- `404` — ticket not found  

---

## Comments

### GET /api/tickets/:id/comments

| | |
|--|--|
| **Purpose** | List comments for a ticket (oldest first) |
| **Auth** | Required |

**Response `200`**

```json
[
  {
    "id": 1,
    "ticketId": 1,
    "message": "Looking into this",
    "createdBy": 2,
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
]
```

**Error responses**

- `401` — unauthorized  
- `404` — ticket not found  

---

### POST /api/tickets/:id/comments

| | |
|--|--|
| **Purpose** | Add a comment; `createdBy` from JWT |
| **Auth** | Required |

**Request**

```json
{ "message": "Looking into this" }
```

**Validation rules**

- `message`: required, trimmed, non-empty  

**Response `201`:** created comment object

**Error responses**

- `400` — validation failed  
- `401` — unauthorized  
- `404` — ticket not found  

---

## Endpoint index

| Method | Path | Auth | Purpose |
|--------|------|------|---------|
| GET | `/api/health` | No | Liveness probe |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/users` | Yes | List users |
| GET | `/api/tickets` | Yes | List (+ `q`, `status`, stretch filters/sort) |
| POST | `/api/tickets` | Yes | Create |
| GET | `/api/tickets/:id` | Yes | Detail |
| PATCH | `/api/tickets/:id` | Yes | Update fields (not status) |
| PATCH | `/api/tickets/:id/status` | Yes | State-machine transition |
| GET | `/api/tickets/:id/comments` | Yes | List comments |
| POST | `/api/tickets/:id/comments` | Yes | Add comment |
