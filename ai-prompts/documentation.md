# AI Prompt Log — Documentation

Activity: README, PR description, secrets check, and this prompt-history folder.  
Tool: Cursor Agent.  
Related outputs: `README.md`, `pr-description.md`, `.gitignore`, `ai-prompts/*.md`

---

## Entry DOC1 — README + PR description + secrets

**Prompt (summary):**
> next phase — Documentation  
> Refresh `README.md`: project overview, tech stack, prerequisites, full setup (DB → backend → frontend), how to run tests, required env vars, known limitations — must work from a clean clone.  
> Write `pr-description.md`: Summary, Features Implemented, Technical Changes, Database Changes, Testing Done, AI Usage Summary, Screenshots/Demo Notes, Known Limitations, Future Improvements.  
> No-secrets check: confirm `.env` is git-ignored and only `.env.example` is committed.

**AI response summary:**
- Rewrote README as clean-clone path with env tables and limitations.
- Filled PR description sections including honest testing notes (unit green; integration needs credentials).
- Strengthened `.gitignore` (`.env`, `.env.*`, keep `**/.env.example`).
- Local audit: `backend/.env` exists on disk; examples only should be committed; workspace had no git repo yet so check is policy + ignore rules until `git init`.

**Accepted:**
- Document seeded `password123` as **demo seed**, not a production secret.
- Explicit secrets policy section in README + checklist in PR description.

**Changed:**
- Tightened ignore patterns so nested `.env` files stay out while examples stay in.

**Rejected:**
- Pasting real `DATABASE_URL` passwords into README “so clone works without editing.”
- Committing `backend/.env`.

---

## Entry DOC2 — Prompt history phase (this folder)

**Prompt (summary):**
> Prompt History — `ai-prompts/`: build continuously, never reconstruct only at the end.  
> One file per activity: planning, design, implementation, testing, debugging, code-review, documentation.  
> For each significant prompt: prompt text/summary, AI response summary, accepted / changed / rejected + why.  
> Aim for context-setting, iteration, visible correction of wrong AI suggestions, stack-specific guidance, testing & debugging prompts — not one-liners or final-answer paste.

**AI response summary:**
- Created the seven activity logs from the real Cursor session (kickoff → plan → TS pivot → Aarav email → migrate explainers → phase briefs → tests → debugging → review triage → docs).
- Kept `starting.md` as the original business brief paste.
- Called out explicit corrections: TypeScript pivot; `aarav@ttn.com` (not Alice / not `aatav`); rejected review hardenings; honest red integration due to Postgres auth.

**Accepted:** Structure and honesty requirements of the assessment.

**Changed:** Backfilled continuous chat into the required filenames now that the assessment phase asks for them — entries still map to real prompts/timestamps in the Cursor transcript, not invented bugs.

**Rejected:**
- One-line prompt lists with no accept/reject.
- Pretending every Jest suite was green.
- Hiding that the first scaffold was JS until corrected.

**Stack-specific guidance preserved across docs prompts:**
- Raw SQL + `pg`, not Prisma, unless approved.
- Contract-first endpoints; PATCH status map; zod on backend; Vite `VITE_API_BASE_URL`.
