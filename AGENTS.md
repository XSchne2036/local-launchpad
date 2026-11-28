# Project rules

- Phone numbers are normalised per search country (leading 0 -> country code, wa.me digits only); the country table exists twice, `src/lib/phone.ts` and `backend/app/phone.py`, and both must be changed together. Why: frontend cockpit and Python admin must produce identical links.
- `/admin` hydrates its local workspace without network requests; explicit actions alone read/sync FastAPI, and failed searches remain jobs, not generated leads. Why: offline operation must preserve data without fabricating Google results.
- Keep the workspace schema, persistence, pending call edits, and search queue in `src/lib/local-workspace.ts`; synchronize only acknowledged edits. Why: one tested boundary prevents offline data loss and remote overwrites.
- Lead edits/deletions and per-lead customer responses/callback times stay local; merge remote rows through override/tombstone lists and preserve local call fields. Why: manual reads must not undo local edits or resurrect deleted entries.
- "Build with MrErmin" opens `VITE_MRERMIN_URL` (default https://mrermin.wasmer.app) `/onboarding` with lead data as query params. Why: MrErmin Connect has no public API yet.
