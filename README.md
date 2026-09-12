# LocalLift

A full-stack lead generation tool for local businesses. Finds businesses without websites via Google Maps, generates AI-powered landing pages for them, and manages the entire sales funnel—all automatically.

## What it does

LocalLift scans Google Maps for local businesses (hairdressers, restaurants, plumbers, etc.) that don't have websites, automatically generates modern, SEO-optimized landing pages for them, and provides a dashboard to manage leads, track conversions, and reach out to business owners.

**Key workflow:**
1. **Scrape** → Find businesses on Google Maps by category and location
2. **Generate** → Create landing pages via Lovable's AI "Build with URL"
3. **Claim** → Business owners claim their site with one click (Google OAuth)
4. **Manage** → Track leads, send outreach emails, monitor conversions

---

## Tech Stack

| Component | Technology |
|-----------|-----------|
| **Frontend** | TanStack Start + React 19 + Tailwind CSS v4 + shadcn/ui |
| **Backend** | Python FastAPI + uvicorn |
| **Storage** | JSON files (no database setup needed) |
| **Page Generation** | Lovable AI via Build-with-URL links |
| **Deployment** | Cloudflare Workers (frontend), Cloudflare Tunnel (backend) |

**Key Libraries:**
- `@tanstack/react-router` — File-based routing
- `@tanstack/react-query` — Server state management
- `react-hook-form` + `zod` — Form validation
- `recharts` — Analytics charts
- `lucide-react` — Icons
- `fastapi` + `httpx` — Backend API & HTTP client
- `python-dotenv` — Environment config

---

## How it's organized

```
local-launchpad/
├── src/                          # Frontend (TanStack Start / React 19)
│   ├── routes/                   # File-based routing
│   │   ├── __root.tsx           # Layout wrapper
│   │   ├── index.tsx            # Landing page (marketing)
│   │   └── sitemap[.]xml.ts     # SEO sitemap
│   ├── components/              # Reusable React components
│   ├── hooks/                   # Custom React hooks
│   ├── lib/                     # Utilities (error handling, etc.)
│   ├── styles.css              # Global Tailwind + animations
│   ├── server.ts               # Cloudflare Workers entry point
│   ├── router.tsx              # Router config
│   └── start.ts                # React hydration bootstrap
│
├── backend/                     # Python FastAPI backend
│   ├── app/
│   │   ├── main.py            # FastAPI app, routes, CORS
│   │   ├── scraper.py         # Google Places API integration
│   │   ├── ai.py              # Lovable AI integration
│   │   ├── renderer.py        # Page HTML generation
│   │   ├── themes.py          # Design templates & colors
│   │   ├── outreach.py        # SMTP email sending
│   │   ├── i18n.py            # Internationalization (DE/EN/ID)
│   │   ├── tunnels.py         # Cloudflare Tunnel helpers
│   │   ├── storage.py         # JSON file I/O
│   │   └── versions.py        # Version management
│   ├── data/                  # JSON storage for leads, sites, conversions
│   ├── requirements.txt       # Python dependencies
│   └── README.md              # Backend setup docs
│
├── public/                    # Static assets
├── package.json              # Frontend dependencies & scripts
├── vite.config.ts            # Vite build config
├── tsconfig.json             # TypeScript config
├── eslint.config.js          # Linting rules
├── wrangler.jsonc            # Cloudflare Workers config
├── pnpm-workspace.yaml       # Monorepo config
└── replit.md                 # Replit-specific setup

```

### How it fits together

The frontend is a **landing page** (marketing site) + **admin dashboard** served from two ports:

- **Port 5000** (frontend): Marketing landing page → "Admin öffnen" button links to backend
- **Port 8000** (backend): Admin dashboard where users scrape leads, generate pages, manage claims

When a user clicks "Admin öffnen" on the landing page, they're taken to the backend's `/` route (port 8000). The backend stores all lead data as JSON files in `backend/data/` and serves both a REST API and HTML dashboard.

**Data flow:**
1. Admin inputs search term + location → Backend calls **Google Places API**
2. Backend stores results in JSON → Frontend fetches & displays in dashboard
3. Admin clicks "Generate Build-URL" → Backend calls **Lovable AI Build API** → Links open in Lovable
4. Business owner claims site on Lovable → Data flows back to LocalLift dashboard
5. Admin sends outreach emails (SMTP) → Conversions tracked in JSON

---

## Getting started

### Prerequisites

- Node.js 18+ (or Bun)
- Python 3.10+
- Google Places API key
- Optional: SMTP credentials for email outreach

### Installation

#### 1. Clone & install frontend

```bash
git clone https://github.com/XSchne2036/local-launchpad.git
cd local-launchpad

# Using pnpm (recommended)
pnpm install

# Or npm
npm install
```

#### 2. Set up backend

```bash
cd backend

# Create virtual environment
python -m venv .venv
source .venv/bin/activate      # Windows: .venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy environment template
cp .env.example .env
```

#### 3. Configure environment

Edit `backend/.env`:

```bash
# Required
GOOGLE_PLACES_API_KEY=your_google_places_api_key_here

# Optional (for email outreach)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=your_email@gmail.com
SMTP_FROM_NAME="LocalLift"
SMTP_SECURE=true

# Optional (for translations via Lovable)
LOVABLE_API_KEY=your_lovable_key_here

# Set if frontend and backend run on different hosts
VITE_BACKEND_URL=http://localhost:8000
```

**How to get Google Places API key:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable "Places API (New)"
4. Create an API key
5. Restrict to IP if needed

---

## Running locally

### Development mode (two terminals)

**Terminal 1 — Frontend (port 5000):**
```bash
pnpm dev --port 5000 --host 0.0.0.0
```

**Terminal 2 — Backend (port 8000):**
```bash
cd backend
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Then open:
- **http://localhost:5000** — Marketing landing page
- **http://localhost:8000** — Admin dashboard

### Using batch scripts (Windows)

```bash
startfrontend.bat      # Opens frontend on port 5000
startbackend.bat       # Opens backend on port 8000
```

### Running in Replit

The repo includes `.replit` configuration that auto-starts both services:
- Run button triggers `pnpm dev --port 5000 --host 0.0.0.0`
- Replit workflow runs `cd backend && uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload`

---

## Usage

### Admin Dashboard

Access at **http://localhost:8000** (or your Replit preview URL).

#### 1. Scrape leads
```bash
# Via UI
1. Enter search term (e.g., "Friseur")
2. Select region/country
3. Click "Scannen"

# Via API
curl -X POST "http://localhost:8000/scraper/run?query=Friseur%20Berlin%20Mitte&region=DE"
```

#### 2. Generate build URLs
```bash
# Single lead
curl -X POST "http://localhost:8000/sites/generate/LEAD_ID?language=de"

# Batch (5 at once)
curl -X POST "http://localhost:8000/sites/generate-batch?limit=5&language=de"
```

#### 3. Send outreach
- WhatsApp links: `wa.me/phone` for direct messaging
- Email templates: Pre-filled mailto: links
- SMTP batch: Send to up to 10 leads at once

#### 4. Manage claims
- Track which businesses have claimed their sites
- Download contact info as `.vcf` (vCard)
- Monitor conversion funnel

### API Documentation

Interactive Swagger UI available at:
```
http://localhost:8000/docs
```

---

## Deployment

### Frontend (TanStack Start → Cloudflare Workers)

```bash
pnpm build
wrangler deploy
```

Builds to `dist/` and deploys via Wrangler.

### Backend (FastAPI → Cloudflare Tunnel)

```bash
cd backend
cloudflared tunnel --url http://localhost:8000
```

Creates a `*.trycloudflare.com` public URL for customers.

### Production checklist

- [ ] Set `VITE_BACKEND_URL` to production backend URL
- [ ] Generate real Google Places API key
- [ ] Configure SMTP for outreach emails
- [ ] Enable HTTPS
- [ ] Add custom domain
- [ ] Set up log aggregation
- [ ] Add rate limiting to API endpoints

---

## Language support

LocalLift supports **German (de), English (en), and Indonesian (id)** out of the box.

- Auto-detects language from browser
- Routes: `/de/`, `/en/`, `/id/`
- Backend translates scraper results via AI
- Dashboard UI fully localized

To add a language:
1. Edit `backend/app/i18n.py` → add translation logic
2. Add route in `src/routes/` (e.g., `index[.]en.tsx`)
3. Update `backend/app/main.py` → add language param

---

## Features

- ✅ **Google Maps scraper** — Finds businesses without websites
- ✅ **AI page generation** — Modern, SEO-optimized landing pages
- ✅ **Multi-language** — German, English, Indonesian
- ✅ **Lead management** — Dashboard with filters & batch actions
- ✅ **Outreach tools** — WhatsApp, email, SMTP batch sending
- ✅ **vCard export** — Download contact info for address book
- ✅ **Cloudflare tunnel** — Public URLs for customer hosting
- ✅ **GDPR-compliant** — No tracking, minimal data storage
- ✅ **Themeable** — Multiple design templates & colors
- ✅ **Dark mode** — Navy (#1a3a6b) primary, amber (#e8a020) accent

---

## Project structure notes

- **No database** — Everything stored as JSON files in `backend/data/`
- **Lovable integration** — Sites aren't hosted by LocalLift; instead, Lovable generates them via "Build with URL"
- **File-based routing** — TanStack Router auto-generates routes from `src/routes/` filenames
- **Type-safe forms** — React Hook Form + Zod validation throughout
- **Monorepo-ready** — `pnpm-workspace.yaml` supports multi-package setup

---

## Environment variables reference

### Frontend (`.env` or Vite env)
- `VITE_BACKEND_URL` — Backend API URL (default: `http://localhost:8000`)

### Backend (`backend/.env`)
- `GOOGLE_PLACES_API_KEY` — Required. Google Places API key
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` — Optional. Email sending
- `SMTP_FROM`, `SMTP_FROM_NAME`, `SMTP_SECURE` — Optional. Email sender details
- `LOVABLE_API_KEY` — Optional. For AI-powered translations

---

## Troubleshooting

### Frontend won't connect to backend
- Check `VITE_BACKEND_URL` matches your backend URL
- Ensure backend is running on correct port
- Check CORS headers in `backend/app/main.py`

### Google Places API failing
- Verify API key is valid and Places API (New) is enabled
- Check rate limits / quota
- Ensure API key has appropriate restrictions

### SMTP emails not sending
- Verify `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`
- Check Gmail: Use [app-specific password](https://support.google.com/accounts/answer/185833), not account password
- Verify sender email matches `SMTP_FROM`

### JSON storage not persisting
- Ensure `backend/data/` directory exists and is writable
- Check file permissions in hosting environment

---

## Contributing

1. Fork & clone
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## License

This project is open source. Check LICENSE file for details.

---

## Contact

Questions? Open an issue or email hello@locallift.io

---

## Roadmap

- [ ] Database backend (optional, to replace JSON)
- [ ] Website builder UI (in-app page editor)
- [ ] Payment integration (Stripe for Pro tier)
- [ ] Advanced analytics (Google Analytics integration)
- [ ] Mobile app (React Native)
- [ ] More languages (FR, ES, IT)
- [ ] Affiliate program
- [ ] White-label solution

---

**Made with ❤️ by XSchne2036**
