# Project rules

- Phone numbers are normalised per search country using the single table in `src/lib/phone.ts` (leading 0 -> country code, wa.me digits only). Why: the TypeScript search service and cockpit must produce identical links.
- `/admin` hydrates its local workspace without network requests; explicit actions alone call same-origin server functions, and failed searches remain jobs, not generated leads. Why: offline operation must preserve data without fabricating Google results.
- Keep the workspace schema, persistence, pending call edits, and search queue in `src/lib/local-workspace.ts`; synchronize only acknowledged edits. Why: one tested boundary prevents offline data loss and remote overwrites.
- Lead edits/deletions and per-lead customer responses/callback times stay local; merge remote rows through override/tombstone lists and preserve local call fields. Why: manual reads must not undo local edits or resurrect deleted entries.
- "Build with MrErmin" opens `VITE_MRERMIN_URL` (default https://mrermin.wasmer.app) `/onboarding` with lead data as query params. Why: MrErmin Connect has no public API yet.
- Run a single TanStack application; startup scripts all delegate to `start.bat`, never Python or a second port. Why: the cockpit and search must be one application on a laptop and in preview.
- Only explicit loopback local mode may read/write `data.local/workspace.json`; deployed environments keep personal records in the browser with portable JSON import/export. Why: Worker filesystems are not durable or private per-user storage.
- Paid Places calls require a signed HttpOnly search session online; loopback local mode can use a private Google key directly, online uses the linked Google connector. Why: prevent public credential abuse without making laptop operation depend on a Cloud account.
- Preserve legacy JSON files in `backend/data`; migrate leads only on an explicit local sync or import. Why: migration must not destroy old records or cause network requests on hydration.
- Keep browser search timing in search-cooldown.ts and use-search-cooldown.ts; all search triggers reserve the shared deadline, but browser timing never replaces server authentication or durable billing quotas. Why: consistent tab/reload behavior must not be mistaken for global abuse protection.
