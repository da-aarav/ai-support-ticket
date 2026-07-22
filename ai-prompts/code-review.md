# AI Prompt Log — Code Review

Activity: Use AI as a **reviewer**, then triage findings into accept / reject with reasons.  
Tool: Cursor Agent.  
Related outputs: `code-review-notes.md`, `review-fixes.md`, concrete patches in backend/frontend

---

## Entry CR1 — Senior-engineer review prompt (backend + frontend)

**Prompt (adapted from assessment example + our rules):**
> Review the backend (`routes`, `controllers`, `services`, `middleware`, `validators`) as a senior engineer would. Flag: missing input validation, SQL injection risk, inconsistent error responses, missing auth on write routes, N+1 patterns, and anything that violates `tool-specific/cursor-workflow/cursor-rules-or-instructions.md`.  
> For each issue: explain why it matters and suggest a fix — **don’t silently rewrite whole files**.  
> Also review the frontend for XSS, auth/token handling, silent errors, hardcoded API URLs, status-transition trust (UI vs API), PATCH vs PUT mismatch, loading/empty states.  
> Then help me write `code-review-notes.md` (AI summary, my observations, changes made, suggestions rejected and why) and `review-fixes.md` (concrete file-level changes).

**AI response summary:**
- Backend highs/meds: insecure JWT default; non-strict zod; undocumented `/health`; unvalidated JWT claims; missing DB URL fail-fast; LIKE wildcard; unbounded lengths; optional concurrency lock suggestion.
- Frontend highs/meds: ProtectedRoute checked user only; no global 401 handling; unsafe `JSON.parse`; silent users/comments errors; status double-submit; localStorage JWT risk; demo login prefills.

**Accepted (implemented — see `review-fixes.md`):**
1. Require `JWT_SECRET` / `DATABASE_URL` at boot (test-only secret in `NODE_ENV=test`).
2. Zod `.strict()` + length limits; unit tests for strict rejection.
3. Zod-parse JWT claims after verify.
4. Escape LIKE metacharacters in `q`.
5. Document `GET /api/health` in `api-contract.md`.
6. ProtectedRoute requires token **and** user; safe hydrate.
7. Axios 401 → `auth:unauthorized` → logout.
8. Detail page: surface users error; separate comments loading/error; disable status buttons while in flight.

**Rejected (and why) — visible judgment:**

| AI suggestion | Why I rejected it |
|---------------|-------------------|
| `SELECT … FOR UPDATE` / transactional status updates | Real concurrency concern, but out of assessment need; no failing concurrent test; adds complexity. |
| Switch to httpOnly cookie sessions | Would change Bearer JWT contract + CSRF/CORS story; stretch is JWT in Authorization. |
| Remove prefilled demo login credentials | Helps examiners; documented seeds; low risk for local assessment. |
| Debounce search | UX nicety only, not correctness/security. |
| Production-sanitize all 500 logs | Client already gets generic 500 body; verbose `console.error` helps local debug. |
| Silent large “style cleanup” rewrites | Review asked for explain+suggest; drive-by refactors hurt reviewability. |

**Changed vs first AI draft of notes:**
- I insisted rejected items be written with **reasons**, not just omitted — assessment grades judgment on rejects as much as accepts.
- Kept health endpoint by documenting it rather than deleting (AI offered both).

**Why this phase matters:** Shows AI used as reviewer, not only generator, and that I did not accept every suggestion.

---

## Entry CR2 — Verification after fixes

**Prompt / ask:**
> After applying accepted fixes, re-run typecheck and unit tests; confirm frontend still builds.

**AI response summary / results:**
- `npx tsc --noEmit` + `npm run test:unit` → 34 passed.
- `frontend` production build OK.
- Reminder: local `.env` must set a real `JWT_SECRET` or API won’t start outside test.

**Accepted:** Record verification commands in `review-fixes.md`.

**Rejected:** Marking integration suite as fixed without repairing Postgres credentials on this machine.
