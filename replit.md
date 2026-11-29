# LocalLift

Single TanStack Start / React 19 / TypeScript application, port 5000. Python is no longer installed or started by the workflows.

Run `pnpm dev --port 5000 --host 0.0.0.0`. All Admin buttons lead to `/admin` on this same application, not a separate port.

Workspace records hydrate from the browser without requests. Google Places is contacted only by an explicit search through a same-origin server function, with automatically prepared signed HttpOnly search-session access; no password or login. Online configure the Google Maps connection. Browser initial/repeat cooldowns are 15 seconds; each running server instance also limits search starts to 15-second intervals with one active search. This is not a durable or distributed billing quota.

Laptop: use `start.bat` and `.env.local` with a private `GOOGLE_PLACES_API_KEY`. No Cloud account required. Explicit loopback-only local sync persists to `data.local/workspace.json` and imports previous `backend/data/leads.json` without modifying it. Other legacy JSON files remain preserved.

See README.md for offline preparation, data transfer and limits. E-mail batch prepares mail-client drafts; former Python SMTP, cloudflared, generated-site/claim/version and translation endpoints are not part of the new runtime.
