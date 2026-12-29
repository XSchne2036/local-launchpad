# Project rules

- Phone: normalise in `src/lib/phone.ts`, libphonenumber first, table fallback. Why: identical links.
- `/admin` hydrates its local workspace without network requests; explicit actions alone call same-origin server functions, and failed searches remain jobs, not generated leads. Why: offline operation must preserve data without fabricating Google results.
- Keep the workspace schema, persistence, pending call edits, and search queue in `src/lib/local-workspace.ts`; synchronize only acknowledged edits. Why: one tested boundary prevents offline data loss and remote overwrites.
- Lead edits/deletions and per-lead customer responses/callback times stay local; merge remote rows through override/tombstone lists and preserve local call fields. Why: manual reads must not undo local edits or resurrect deleted entries.
- "Build with MrErmin" opens `VITE_MRERMIN_URL` (default https://mrermin.de) `/entwurf` link API with `name`, `prompt`, optional `ort`, `typ=business`, optional `ref` (the device's stored MrErmin referral code, else `VITE_MRERMIN_REF`), cut to the API limits in `builders.ts`; name+prompt autostart AI generation; the website language follows the lead country (`siteLanguage`), not the cockpit language. Why: that is the documented mrermin.de entry point.
- Run a single TanStack application; startup scripts all delegate to `start.bat`, never Python or a second port. Why: the cockpit and search must be one application on a laptop and in preview.
- Only explicit loopback local mode may read/write `data.local/workspace.json`; deployed environments keep personal records in the browser with portable JSON import/export. Why: Worker filesystems are not durable or private per-user storage.
- Search: one cookie-free server function on explicit click; server functions use the Same-Origin CSRF middleware, not sessions or login; one active search, 15-second start interval per instance. Why: previews work without third-party cookies.
- Pro: license.ts; HMAC codes in license.server.ts, persisted via safe-local-storage; paypal.functions.ts uses the connector gateway, a signed order ticket and verified completed captures; /lizenz keeps password-protected manual issuance. Why: automatic purchase and free grants need no accounts or database, and redirects never prove payment.
- Preserve legacy JSON files in `backend/data`; migrate leads only on an explicit local sync or import. Why: migration must not destroy old records or cause network requests on hydration.
- Keep browser search timing in search-cooldown.ts and use-search-cooldown.ts; all search triggers reserve the shared deadline, but browser timing never replaces server authentication or durable billing quotas. Why: consistent tab/reload behavior must not be mistaken for global abuse protection.
- Reserve every Places HTTP attempt, including pagination and failed requests, through search-quota.server.ts before fetch; share its rolling hourly cap within the running instance in both local and deployed modes, preserve partial results, and never claim persistence or guaranteed free usage. Why: count actual upstream attempts without adding a mandatory database.
- Unit tests: vitest.config.ts without app bundler plugins. Why: test source logic, not RPC stubs.
- Browser storage access goes through safe-local-storage.ts after hydration; its shared temporary fallback must report non-persistence, and lead/script rendering uses local error boundaries. Why: iframe storage denial must not crash the cockpit or hide the need to export a backup.
- Use @lovable.dev/vite-tanstack-config with automatic deployment bundling and the custom server entry; preserve local environment loading and React deduplication. Why: published server dependencies must be bundled while laptop development remains hosting-independent.
- Keep interface translations in the shared language context and bundled dictionary; hydrate language preference through safe-local-storage, and pass the selected locale to outgoing builder/email links without translating stored lead or call data. Why: language switching must work offline without hydration mismatches or altering customer records.
- AI (pitch.*, debrief.*): logic in `<name>.ts`, gateway only in `.server.ts` behind `.functions.ts`, on explicit click; pitch stored as `aiPitch`, voice debrief saved only after review; static script stays the fallback. Why: offline-safe, no automatic spending.
- Campaign: safe-local-storage.
- Calls: taps append `callLog`; union on merge; outcomes never count.
- Termin-Magnet ordering: pure, tested `call-queue.ts`. Why: callbacks without popups.

- mergeSearchResults counts IDs, resets filters for additions: matches differ.
- Website absent=unknown, null=none, string=URL: preserve backups.
- lead-filters.ts shares telUrl checks: align counts.
- Walkthrough: siteLanguage; previews in CallState; Jitsi UUID links per lead in safe-local-storage, on click only; setup on the card, landline invitations via copy/mailto. Why: reuse links without network calls.
- Email: per-agent SMTP in browser storage, sent on click; worker-mailer, nodemailer fallback on Node. Why: no shared credentials.

- Dialer: dialer.ts; URL view; local progress; autodial.ts (default off); swipe.ts; phoneKind picks WhatsApp vs tel:. Debrief stays inside the card with data-no-swipe and bounded scrolling. Why: microphone and review must not trigger a swipe.
- Offline: only pwa.ts registers /sw.js; never in previews.
- Backup: secure-backup.ts; agent→company: handover.ts (key in URL hash); WebCrypto on device. Why: no readable transit data.
- Play: twa.ts → assetlinks.json.
- MrErmin sign-in: optional PKCE login in mrermin-connect.ts, exchange in `.server.ts` on click, return page `/mrermin`; tokens discarded, only referral code and email kept on the device. Why: per-user referrals without stored access.
- Local MCP: `src/lib/local-mcp.ts` + `src/local-mcp/main.ts`; after changes run `bun run build:mcp`, commit `public/locallift-mcp.mjs`. File-only, no network, supplies no leads. Why: offline, own data.
