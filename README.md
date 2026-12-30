# Mishal S — Personal Portfolio & Private Admin App

A lightweight, accessible, full-stack personal portfolio with a private single-owner admin application for **Mishal S** (B.Tech Artificial Intelligence and Machine Learning student focused on full-stack development and AI/ML).

> **Current status: Production-Ready Configuration (Vercel + Render + MongoDB Atlas + Cloudflare R2)**
>
> All six phases are implemented and configured for both local development and production deployment: dynamic public portfolio, single-owner username/password Admin Console with durable MongoDB sessions + CSRF/Origin guards, live 3-theme switcher persisted in MongoDB, magic-byte-verified media uploads supporting both local disk (development) and private Cloudflare R2 object storage (production), persisted contact inbox, and baseline security headers on both frontend and backend. *(SMS OTP / Twilio Verify was removed at owner request to keep management simple.)*

---

## Project Goals

- Present projects, skills, internships, education, hackathons, achievements, certifications, and resume cleanly across dedicated routes (no single long-scroll homepage).
- Keep the stack simple, maintainable, and recruiter-friendly with zero fabricated metrics, credentials, or placeholder biography claims.
- Protect private admin management behind a single-owner account using bcrypt-hashed credentials, durable MongoDB sessions (`__Host-mp_sid` in production), strict Origin checking, HMAC-derived CSRF tokens, and rate limiting.
- Keep secrets, personal phone numbers, unpublished drafts, and uploaded media strictly out of source control and public endpoints.

## Implementation Status

| Phase | Scope | Status |
| :--- | :--- | :--- |
| Phase 1: Foundation | Workspace structure, `.gitignore`, env templates, Express + MongoDB health API, Next.js shell + same-origin proxy, baseline tests & docs | Implemented |
| Phase 2: Public UI | Theme system, 0–100% loader + word-by-word welcome typing intro, clean welcome landing page, all independent public routes, tech logos, Quick Help Desk on `/about` | Implemented |
| Phase 3: Data & API | 14 Mongoose schemas + indexes/TTL, Zod validation, 11 `/api/public/*` endpoints, non-destructive `$setOnInsert` seed script, live frontend API integration | Implemented |
| Phase 4: Admin Auth & Dashboard | `admin:setup` CLI, bcrypt cost 12, single-owner username/password login, MongoDB sessions, CSRF/Origin checks, `/api/admin/*` CRUD, live theme switcher, `/admin/login` & `/admin/dashboard` | Implemented *(OTP removed at owner request)* |
| Phase 5: Media & Contact | Replaceable `StorageService` (local disk + Cloudflare R2), magic-byte upload validation, `/media/:id` visibility-gated streaming, galleries/cert/resume previews, persisted contact form + admin inbox | Implemented |
| Phase 6 & Deploy Prep | Security/secrets scan, proxy trust, production port binding, R2 migration helper, Vercel/Render/Atlas/R2 docs, lint/typecheck/test/build | Complete |

---

## Architecture

The browser communicates exclusively with the Next.js origin (`http://localhost:3000` in development). Requests to `/api/*` and `/media/*` are proxied via Next.js `rewrites` to the single Express API (`http://127.0.0.1:4000`). No backend/business logic is duplicated in Next.js Route Handlers.

```text
+--------------------------+        same-origin HTTP         +--------------------------+
|   Browser (Visitor or    | ------------------------------> |  Next.js Frontend        |
|   Authenticated Owner)   |   http://localhost:3000         |  (App Router, React 19)  |
|                          | <------------------------------ |  rewrites /api/* &       |
+--------------------------+                                 |  /media/*                |
                                                             +------------+-------------+
                                                                          |
                                                          internal proxy  | http://127.0.0.1:4000
                                                                          v
                                                             +--------------------------+
                                                             |  Express 5 API           |
                                                             |  (TypeScript, Mongoose,  |
                                                             |   Zod, Helmet, RateLimit)|
                                                             +------------+-------------+
                                                                          |
                                                     local TCP (27017)    | mongodb://127.0.0.1:27017/mishal_portfolio
                                                                          v
                                                             +--------------------------+
                                                             |  MongoDB Community       |
                                                             |  (Inspected via Compass) |
                                                             +--------------------------+
```

---

## Folder Structure

```text
mishal-portfolio/
├── README.md
├── .gitignore
├── package.json              # npm workspaces root + orchestration scripts
├── package-lock.json         # Single root lockfile
├── docs/
│   ├── API.md                # Implemented health API + planned API contract
│   ├── DATABASE.md           # Local MongoDB/Compass setup + planned schemas
│   └── DEPLOYMENT.md         # Production HTTPS, origin/CSRF, DB, media & SMS guidance
├── frontend/
│   ├── package.json
│   ├── .env.example          # SITE_URL & INTERNAL_API_URL (no secrets)
│   ├── next.config.ts        # Same-origin /api and /media rewrites
│   ├── postcss.config.mjs
│   ├── eslint.config.mjs
│   ├── tsconfig.json
│   ├── public/
│   │   └── icons/            # 26 source-backed Simple Icons SVGs + CREDITS.md
│   └── src/
│   │   ├── app/              # /, /about, /skills, /projects/[slug], /experience, /education,
│       │                     # /hackathons, /achievements, /certifications, /resume, /contact,
│       │                     # /admin/{login,dashboard}, 404
│       ├── components/
│       │   ├── admin/        # Login, Dashboard, CollectionCrudPanel, Profile/Settings/Resume/Media/Messages/Security
│       │   ├── intro/        # WelcomeLoader (0–100% + word typing) & HomeHub
│       │   ├── layout/       # MotionProvider, SiteHeader, SiteFooter, PageHeader, PageShell
│       │   ├── portfolio/    # TechLogo, StarfieldCanvas, PageTransition, TerminalPanel, HackathonCard, ContactForm, Architecture diagram, ApiUnavailable
│       │   └── ui/           # Minimal primitives (Card, Badge, Button, EmptyMedia, Dialog)
│       ├── lib/              # API client (api.ts), static routes.ts, utilities
│       ├── styles/           # Tailwind CSS v4 tokens & base styles
│       └── types/            # Shared client API & portfolio types
├── backend/
│   ├── package.json
│   ├── .env.example          # Blank secret placeholders + local defaults
│   ├── eslint.config.mjs
│   ├── tsconfig.json
│   ├── scripts/              # seed-portfolio.ts, portfolio-seed-data.ts, setup-admin.ts, migrate-media-to-r2.ts
│   ├── uploads/              # Local media storage (gitignored, except .gitkeep)
│   ├── vitest.config.ts      # Serial test execution for isolated MongoDB suites
│   ├── src/
│   │   ├── app.ts            # Express app factory (security, trust proxy, CORS, routes, /media, errors)
│   │   ├── server.ts         # Startup, MongoDB connection, host/port bind, graceful shutdown
│   │   ├── config/           # Zod env validation & Mongoose connection helper
│   │   ├── controllers/      # Route handlers (health + public)
│   │   ├── middleware/       # requireDatabase, 404 & centralized error handling
│   │   ├── models/           # 14 Mongoose schemas with indexes & TTL sessions
│   │   ├── routes/           # health, public (+contact), auth, admin (+media/messages/theme), media stream
│   │   ├── services/
│   │   │   ├── public.service.ts       # Published-only projections & media/score gating
│   │   │   ├── media-attach.service.ts # Attach & cascade-detach media references
│   │   │   ├── auth/                   # bcrypt/HMAC/CSRF utils & session/origin middleware
│   │   │   └── storage/                # StorageService, local adapter & private Cloudflare R2 adapter
│   │   ├── utils/            # Magic-byte fileSniffer.ts
│   │   └── validators/       # Zod schemas for public, admin CRUD, media & contact
│   └── tests/                # health, public-api, admin-auth, media-contact, production-config
```

---

## Tech Stack

- **Monorepo**: npm workspaces (`frontend`, `backend`), single `package-lock.json`
- **Frontend**: Next.js 16 (App Router), React 19, TypeScript 5.9, Tailwind CSS v4, `@fontsource-variable/geist`, Lucide React, Motion
- **Backend**: Node.js, Express 5, TypeScript 5.9, Mongoose 9, Zod 4, Helmet, CORS, `express-rate-limit`, `cookie-parser`, `dotenv`
- **Database (local dev)**: MongoDB Community Server (`127.0.0.1:27017`) managed with MongoDB Compass
- **Testing & Quality**: Vitest, Supertest, ESLint 9 flat config, TypeScript `tsc --noEmit`

---

## Prerequisites & Local MongoDB Setup

1. **Node.js** `>= 20.19.0` (verified on `v24.14.0`) and **npm** `>= 10.0.0` (verified on `11.19.0`).
2. **MongoDB Community Server** installed and running locally on `127.0.0.1:27017` (do **not** use MongoDB Atlas for local development, and never expose port `27017` to the public internet).
3. **MongoDB Compass** (optional GUI) to connect to `mongodb://127.0.0.1:27017/mishal_portfolio` and inspect collections once Phase 3 adds them.
4. **Git** (optional for local version control — install Git for Windows if you plan to initialize a repository and push to GitHub).

---

## Installation & Running Locally (Windows PowerShell)

```powershell
# 1. Install all workspace dependencies (single lockfile at root)
npm install

# 2. Copy environment templates (never commit real .env files)
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local

# 3. Verify MongoDB Windows service is running
Get-Service -Name '*mongo*'

# 4. Run backend (port 4000) and frontend (port 3000) together
npm run dev
```

Or run them in separate PowerShell terminals:

```powershell
# Terminal 1 — Express API
npm run dev:backend

# Terminal 2 — Next.js Frontend
npm run dev:frontend
```

### Local URLs

| Service | URL |
| :--- | :--- |
| Frontend (Phase 1 Shell) | `http://localhost:3000` |
| Same-Origin Health Proxy | `http://localhost:3000/api/health` |
| Direct Express Health API | `http://127.0.0.1:4000/api/health` |
| Local MongoDB URI | `mongodb://127.0.0.1:27017/mishal_portfolio` |

### Other Platforms (macOS / Linux)

```bash
npm install
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
npm run dev
```

---

## Environment Variables

Only `.env.example` templates are committed. Secret values must remain blank in templates and entered privately inside local `.env` files.

### `backend/.env.example`

| Variable | Purpose | Local / Production Notes |
| :--- | :--- | :--- |
| `PORT` | Express API listening port | `4000` locally (Render injects automatically) |
| `HOST` | Bind interface override | Optional (`127.0.0.1` dev / `0.0.0.0` prod) |
| `TRUST_PROXY` | Reverse-proxy hop count | Optional (`0` dev / `1` prod behind Render) |
| `MONGODB_URI` | MongoDB connection URI | `mongodb://127.0.0.1:27017/mishal_portfolio` locally; Atlas `mongodb+srv://...` in prod |
| `FRONTEND_ORIGIN` | Allowed frontend origin (no trailing slash) | `http://localhost:3000` locally; `https://<app>.vercel.app` in prod |
| `SESSION_SECRET` | Secret for HMAC-derived CSRF tokens (32+ chars) | *(blank in template — required for admin login)* |
| `ADMIN_USERNAME` | Single owner username | *(blank in template — configure privately)* |
| `STORAGE_PROVIDER` | Media storage backend | `local` for dev, `r2` for production |
| `UPLOAD_DIR` | Local persistent upload directory | `./uploads` (used when `STORAGE_PROVIDER=local`) |
| `R2_ACCOUNT_ID` | Cloudflare account ID | Required only when `STORAGE_PROVIDER=r2` |
| `R2_ACCESS_KEY_ID` | Scoped R2 S3 API access key | Required only when `STORAGE_PROVIDER=r2` |
| `R2_SECRET_ACCESS_KEY` | Scoped R2 S3 API secret key | Required only when `STORAGE_PROVIDER=r2` |
| `R2_BUCKET_NAME` | **Private** Cloudflare R2 bucket name | Required only when `STORAGE_PROVIDER=r2` |
| `R2_KEY_PREFIX` | Optional object key prefix inside bucket | `portfolio` |
| `NODE_ENV` | Runtime mode | `development` locally, `production` on Render |

### `frontend/.env.example`

| Variable | Purpose | Local / Production Example |
| :--- | :--- | :--- |
| `SITE_URL` | Canonical public site URL (no trailing slash) | `http://localhost:3000` / `https://<app>.vercel.app` |
| `INTERNAL_API_URL` | Server-side rewrite target for `/api/*` and `/media/*` | `http://127.0.0.1:4000` / `https://<api>.onrender.com` |

> **Never place passwords, session secrets, Atlas URIs, or R2 API keys in `frontend/.env*`, `NEXT_PUBLIC_*` variables, README, logs, screenshots, or Git.**

---

## Workspace Commands

| Command | Status | Description |
| :--- | :--- | :--- |
| `npm install` | Active | Installs root, `frontend/`, and `backend/` dependencies |
| `npm run dev` | Active | Runs Express (`:4000`) and Next.js (`:3000`) together |
| `npm run dev:backend` | Active | Runs only Express API with `tsx watch` |
| `npm run dev:frontend` | Active | Runs only Next.js dev server |
| `npm run lint` | Active | Runs ESLint in `backend/` and `frontend/` |
| `npm run typecheck` | Active | Runs `tsc --noEmit` in `backend/` and `frontend/` |
| `npm test` | Active | Runs backend Vitest + Supertest suite |
| `npm run build` | Active | Builds `backend/dist` and `frontend/.next` |
| `npm run seed` | Active | Non-destructively seeds confirmed resume facts via `$setOnInsert` (safe to re-run) |
| `npm run admin:setup` | Active | Interactively creates the single owner account (masked password prompt, bcrypt cost 12, refuses overwrite) |
| `npm run preview` | Active | Builds both workspaces and starts production servers locally (`next start` + `node dist/server.js`) |
| `npm run migrate:media-r2 --workspace=backend` | Active | Non-destructively copies local `backend/uploads/` files to Cloudflare R2 and updates `storageProvider` to `"object"` |

---

## Security Model

- **Headers & proxy hardening**: `x-powered-by` disabled on both Express and Next.js; `helmet` security headers on Express; `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy` on Next.js responses; `trust proxy` defaults to `1` in production so rate limiting tracks client IPs behind Render.
- **Same-origin routing & cookies**: Browser traffic stays on `SITE_URL`. Next.js rewrites `/api/*` and `/media/*` to `INTERNAL_API_URL`. Production auth cookies use `__Host-mp_sid` (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, no `Domain`).
- **CORS, Origin & CSRF**: Strict CORS matching `FRONTEND_ORIGIN` (no wildcard `*`). Mutating admin/auth requests enforce matching `Origin`/`Referer` and HMAC-derived `X-CSRF-Token`.
- **Single-owner auth**: No public registration, no default passwords, constant-time bcrypt cost 12 comparison, durable MongoDB sessions (`30m` idle / `8h` absolute), session fixation rotation on login, fail-closed `503 AUTH_NOT_CONFIGURED` if `SESSION_SECRET` (32+ chars) or `ADMIN_USERNAME` is absent.
- **Rate limiting & safe errors**: `express-rate-limit` guards `/api/*` (`120`/min dev, `300`/min prod to accommodate Vercel SSR proxy egress), `/api/auth/login` (`10`/15m), and `/api/public/contact` (`5`/15m + honeypot). Stack traces and DB URIs are never leaked.
- **Private media streaming**: Magic-byte verification (`PNG`, `JPEG`, `WebP`, `PDF` only), random UUID keys, traversal checks via `validateStorageKey`, default `private` visibility, and `/media/:id` streaming with `nosniff` and `Cross-Origin-Resource-Policy: same-origin` (R2 bucket stays private).

---

## Production Deployment (Vercel + Render + MongoDB Atlas + Cloudflare R2)

Full step-by-step instructions live in [Deployment Guide (`docs/DEPLOYMENT.md`)](docs/DEPLOYMENT.md). Summary:

### 1. MongoDB Atlas (Database)
- Create a free **M0** cluster and a database user with `readWrite` access to `mishal_portfolio`.
- Copy your TLS URI (`mongodb+srv://...`) into Render's `MONGODB_URI` secret. Never commit it.
- To migrate existing local data safely without wiping or resetting anything, export locally with `mongodump` and import **once** with `mongorestore` (**without `--drop`**). Do **not** run `admin:setup` on every deploy.

### 2. Cloudflare R2 (Persistent Private Media)
- Create a **private** R2 bucket (keep public `r2.dev` access **disabled**).
- Create an API token scoped to **Object Read & Write** for that bucket.
- Add `STORAGE_PROVIDER=r2`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, and `R2_KEY_PREFIX=portfolio` to Render.
- Run `npm run migrate:media-r2 --workspace=backend` once locally (with `MONGODB_URI` temporarily pointed at Atlas and R2 keys in `backend/.env`) to upload existing local files non-destructively.

### 3. Render (Express Backend Web Service)
| Setting | Value |
| :--- | :--- |
| Runtime | Node (`>= 20.19`) |
| Root Directory | *(repository root `.`)* |
| Build Command | `npm ci && npm run build --workspace=backend` |
| Start Command | `npm run start --workspace=backend` |
| Health Check Path | `/api/health` |
| Required Env Vars | `NODE_ENV=production`, `MONGODB_URI`, `FRONTEND_ORIGIN` (no trailing slash), `SESSION_SECRET` (32+ chars), `ADMIN_USERNAME`, `STORAGE_PROVIDER=r2`, `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_KEY_PREFIX` |

### 4. Vercel (Next.js Frontend)
| Setting | Value |
| :--- | :--- |
| Framework Preset | Next.js |
| Root Directory | `frontend` |
| Install Command | `cd .. && npm ci` |
| Build Command | `npm run build` |
| Required Env Vars | `SITE_URL=https://<your-app>.vercel.app`, `INTERNAL_API_URL=https://<your-api>.onrender.com` *(no trailing slashes)* |

### 5. Post-Deploy Live Updates & Verification
- Every public route uses `export const dynamic = "force-dynamic"` with `cache: "no-store"`, so Admin edits (projects, profile, skills, themes, images, resumes) appear immediately on the live site with **no redeployment**.
- Verify `https://<your-app>.vercel.app/api/health` returns `200`, confirm `/admin/login` sets `__Host-mp_sid` (`HttpOnly`, `Secure`, `SameSite=Lax`), verify the Admin Overview card shows `Storage: Cloudflare R2`, test switching themes, uploading a test image, checking persistence after a Render redeploy, and submitting a contact message.
- **Strong password reminder**: Change the owner password to a strong unique value via Admin → Settings before sharing the live URL. Never put your admin username or password in source, `.env.example`, or README.

---

## Documentation

- [API Contract (`docs/API.md`)](docs/API.md)
- [Database Guide (`docs/DATABASE.md`)](docs/DATABASE.md)
- [Deployment Notes (`docs/DEPLOYMENT.md`)](docs/DEPLOYMENT.md)

## Private Admin Setup

1. Generate a strong random `SESSION_SECRET` (32+ characters) locally:
   ```powershell
   node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
   ```
2. Open `backend/.env` privately in your editor (never commit it) and set:
   - `SESSION_SECRET` (32+ chars)
   - `ADMIN_USERNAME` (your chosen private owner username)
3. Create the single owner account interactively (password input is masked; no default password is stored in source):
   ```powershell
   npm run admin:setup
   ```
4. Sign in at `http://localhost:3000/admin/login`. Use a strong, unique password before ever deploying publicly.

## Final QA Notes, Limitations & Future Improvements

- **Automated tests**: Backend Vitest + Supertest suites (`health`, `public-api`, `admin-auth`, `media-contact`, and `production-config`) run against isolated `_test` databases that are dropped automatically afterward.
- **Browser E2E & Screenshots**: Playwright browser automation is not installed in this environment, and no fabricated screenshots are committed.
- **Production storage & database**: `backend/uploads/` is for local development only. Production uses `STORAGE_PROVIDER=r2` (private Cloudflare R2 bucket via `@aws-sdk/client-s3`) and authenticated TLS MongoDB Atlas. Never expose port `27017` to the internet.
- **Strong password recommendation**: Since SMS OTP was removed to keep the app simple, protect production deployments with a strong unique password (consider re-enabling MFA/OTP before public hosting).
- **Safe local recovery**: If locked out of Admin locally, remove the single document in `admins` and clear `sessions` via MongoDB Compass, then re-run `npm run admin:setup`.
- **Git & License**: `git` was not installed on `PATH` during workspace inspection (`.gitignore` is ready — install Git for Windows before pushing to GitHub). License is intentionally omitted until chosen by the owner.

### Future Improvements (Optional)
- Add Playwright E2E tests under `tests/e2e/` once browsers are installed.
- Add automated `mongodump` backup scheduling once deployed.
- Optional MFA/2FA layer on top of password sessions for public hosting.
