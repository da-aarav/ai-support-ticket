# Review Fixes

Concrete changes made **as a direct result** of the AI-assisted code review.  
(If you commit these, point examiners at this file + the commit that contains them.)

---

## Backend

### 1. Require secrets / DB URL at boot
**Files:** [`backend/src/config/index.ts`](backend/src/config/index.ts)

- Removed insecure default JWT secret for normal runs.
- Throws if `JWT_SECRET` is missing (except `NODE_ENV=test`, which sets a test-only secret).
- Throws if `DATABASE_URL` / `DATABASE_URL_TEST` is missing.

### 2. Strict zod schemas + length limits
**Files:** [`backend/src/validators/schemas.ts`](backend/src/validators/schemas.ts), [`backend/tests/unit/validators.test.ts`](backend/tests/unit/validators.test.ts)

- `.strict()` on create/update ticket, status, and comment bodies so unknown keys (`status`, `createdBy`, etc.) return **400**.
- Max lengths on description (10000), message (5000), search `q` (200).
- Unit tests assert strict rejection of `status` on create/update.

### 3. Validate JWT claims
**Files:** [`backend/src/middleware/auth.ts`](backend/src/middleware/auth.ts)

- After `jwt.verify`, parse payload with zod (`sub` coerced to positive int, email, name, role).
- Invalid claim shapes → 401.

### 4. Escape LIKE metacharacters in search
**Files:** [`backend/src/services/ticketService.ts`](backend/src/services/ticketService.ts)

- `escapeLike()` + `ILIKE … ESCAPE '\'` so user `%` / `_` are literal.

### 5. Document health endpoint in contract
**Files:** [`api-contract.md`](api-contract.md)

- `GET /api/health` listed so it is no longer an undocumented/invented route.

---

## Frontend

### 6. Auth gate = token + user; safe hydrate
**Files:** [`frontend/src/context/AuthContext.tsx`](frontend/src/context/AuthContext.tsx), [`frontend/src/components/ProtectedRoute.tsx`](frontend/src/components/ProtectedRoute.tsx)

- `ProtectedRoute` requires both `token` and `user`.
- `JSON.parse` of stored user wrapped in try/catch; clears storage on corruption.
- Exposes `token` on context; clears stale user if token missing.

### 7. Global 401 handling
**Files:** [`frontend/src/api/client.ts`](frontend/src/api/client.ts), AuthContext

- On 401 (except login), dispatch `auth:unauthorized` → logout clears storage.
- Prevents a stuck “logged in” UI with a dead JWT.

### 8. Ticket detail error / loading fixes
**Files:** [`frontend/src/pages/TicketDetailPage.tsx`](frontend/src/pages/TicketDetailPage.tsx)

- Surface `/users` load failures (no empty `.catch`).
- Separate `commentsError` + `commentsLoading` (no false “No comments yet”).
- Disable status buttons while a transition request is in flight.

---

## Verification after fixes

```bash
cd backend && npx tsc --noEmit && npm run test:unit
# 34 passed (unit)

cd frontend && npm run build
# tsc + vite build OK
```

Ensure `backend/.env` includes a real `JWT_SECRET` (copy from `.env.example` and change it) or the API will refuse to start outside test mode.
