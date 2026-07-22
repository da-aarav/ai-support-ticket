# Code Review Notes

AI used as a **reviewer** (senior-engineer pass), not only as a generator. Findings were triaged: some accepted and fixed, some consciously rejected.

---

## AI-Assisted Review Summary

Cursor was asked to review:

- Backend: `routes`, `controllers`, `services`, `middleware`, `validators` for missing validation, SQL injection, inconsistent errors, missing auth on writes, N+1, and violations of `cursor-rules-or-instructions.md`.
- Frontend: XSS, auth/token handling, silent errors, hardcoded API URLs, status-transition trust, PATCH vs PUT, loading/empty states.

### Backend — what AI flagged

| Sev | Finding | Disposition |
|-----|---------|-------------|
| High | Insecure `JWT_SECRET` fallback if env missing | **Accepted** — fixed |
| Med | Zod schemas not `.strict()` (unknown fields like `status` / `createdBy` silently stripped) | **Accepted** — fixed |
| Med | `GET /api/health` not in api-contract | **Accepted** — documented in contract |
| Med | JWT payload cast without schema validation | **Accepted** — zod parse on claims |
| Med | Fail-fast if `DATABASE_URL` missing | **Accepted** — fixed |
| Low | LIKE wildcard abuse in `q` | **Accepted** — escape + `ESCAPE` |
| Low | Unbounded description/message/`q` length | **Accepted** — max lengths |
| Low | Concurrent status update race (no row lock) | **Rejected** — see below |
| Low | Sanitize 500 error logging in production | **Rejected** — see below |

**Already solid (no change):** parameterized SQL + sort allowlists; `requireAuth` on ticket writes; `createdBy` from token; ownership 403; status only via `/status`; no N+1; password hash never returned.

### Frontend — what AI flagged

| Sev | Finding | Disposition |
|-----|---------|-------------|
| High | `ProtectedRoute` only checked `user`, not token | **Accepted** |
| High | No global 401 → stuck “logged in” UI | **Accepted** |
| High | Unsafe `JSON.parse` of localStorage user | **Accepted** |
| Med | Silent `/users` failure on detail page | **Accepted** |
| Med | Comments error shown as false empty state | **Accepted** |
| Med | Status buttons no loading / double-submit | **Accepted** |
| Med | JWT in localStorage (XSS risk) | **Rejected** — see below |
| Low | Prefilled demo login credentials | **Rejected** — see below |

**Already solid:** no `dangerouslySetInnerHTML`; `VITE_API_BASE_URL`; PATCH matches contract; status mutations still hit the API.

---

## My Review Observations

1. The state-machine and ownership rules were already the strongest part of the backend; review risk was mostly **secrets/config** and **validation strictness**, not missing auth on writes.
2. Frontend auth UX had a classic SPA gap: UI “session” vs real JWT validity. Fixing 401 + token gate matters more than polishing empty states.
3. AI occasionally suggests production hardening (row locks, httpOnly cookies) that is out of scope for this assessment — rejecting those keeps the diff reviewable and on-contract.
4. Documenting `/api/health` was better than deleting it: useful for local ops and still respects “no invented endpoints” once it’s in the contract.

---

## Changes Made After Review

See [`review-fixes.md`](review-fixes.md) for the concrete file-level list.

High level:

- Backend config fails without `JWT_SECRET` / `DATABASE_URL` (test uses an isolated secret).
- Ticket create/update/status/comment schemas are `.strict()` with length limits.
- Auth middleware validates JWT claims with zod.
- Search `q` escapes LIKE metacharacters.
- Frontend: token + user required for protected routes; safe parse; 401 clears session; detail page surfaces users/comments errors and status loading.

---

## Suggestions Rejected (and why)

| Suggestion | Why rejected |
|------------|--------------|
| **`SELECT … FOR UPDATE` / transactional status updates** | Real concurrency concern, but rare for this assessment workload; adds complexity without a failing test. Deferred unless we add a concurrent-transition test. |
| **httpOnly cookie sessions instead of localStorage JWT** | Would change the auth contract (Bearer in `Authorization`) and CORS/CSRF story. Assessment stretch is JWT Bearer + client storage. |
| **Remove prefilled login credentials** | Useful for demos and examiners; README already documents seeds. Low risk in a local assessment app. |
| **Debounce ticket search** | UX nicety only; not a security/correctness issue. |
| **Production-only sanitized error logging** | Current handler already returns a generic 500 body to clients; full `console.error` helps local debugging. Can revisit for a real deploy. |
| **Silent rewrite of large files “to clean style”** | Review asked for explain + suggest, not drive-by refactors; we only patched accepted findings. |

---

## How to re-run the review prompt

```
Review backend src/routes, controllers, services, middleware and frontend src/
as a senior engineer. Flag missing validation, SQL injection, inconsistent errors,
missing auth on writes, N+1, and rule violations from
tool-specific/cursor-workflow/cursor-rules-or-instructions.md.
For each issue: why it matters + suggested fix — do not silently rewrite files.
```
