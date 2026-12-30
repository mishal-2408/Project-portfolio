# API Documentation

All browser requests go through the Next.js same-origin rewrite proxy (`/api/*` → `${INTERNAL_API_URL}/api/*`, defaulting to `http://127.0.0.1:4000`).

---

## Implemented Endpoints (Phase 1)

### `GET /api/health`

Returns API process health and current local MongoDB connectivity status without exposing connection URIs or credentials.

- **Access**: Public
- **Rate Limit**: Covered by baseline `/api` limiter (`120` requests / minute / IP in development, `300` / minute in production to accommodate Vercel SSR proxy egress)
- **Status Codes**:
  - `200 OK` — MongoDB connection state is `connected`
  - `503 Service Unavailable` — MongoDB is disconnected, connecting, or disconnecting

#### Example `200 OK` Response

```json
{
  "status": "ok",
  "service": "mishal-portfolio-api",
  "version": "0.1.0",
  "environment": "development",
  "timestamp": "2026-12-22T16:30:00.000Z",
  "uptimeSeconds": 14,
  "database": {
    "status": "connected",
    "name": "mishal_portfolio"
  }
}
```

#### Error Response Shape

All 404 and unhandled errors return a consistent JSON envelope:

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "The requested endpoint was not found."
  }
}
```

Stack traces are never returned to clients.

---

## Implemented Public Read Endpoints (Phase 3)

All endpoints below require MongoDB connectivity (returning `503 DATABASE_UNAVAILABLE` if disconnected), return `{ "data": ... }`, and expose **published fields only**:

| Method | Path | Behavior |
| :--- | :--- | :--- |
| `GET` | `/api/public/profile` | Published singleton profile + published social links + optional `public` photo metadata |
| `GET` | `/api/public/settings` | Published singleton site title/description + published social links |
| `GET` | `/api/public/skills` | Published skills grouped by `categoryOrder` |
| `GET` | `/api/public/projects` | Published projects sorted by `order` (with `public` media refs only) |
| `GET` | `/api/public/projects/:slug` | Published project by lowercase hyphenated slug (`400 VALIDATION_ERROR` on invalid slug, `404 NOT_FOUND` on draft/missing) |
| `GET` | `/api/public/experience` | Published internship timeline entries |
| `GET` | `/api/public/education` | Published education entries (`score` strictly omitted unless `showScore === true`) |
| `GET` | `/api/public/hackathons` | Published hackathons with `public` media gallery entries only |
| `GET` | `/api/public/achievements` | Published achievements with `public` supporting media only |
| `GET` | `/api/public/certifications` | Published certifications with optional `public` credential media only |
| `GET` | `/api/public/resume` | `{ available: false, resume: null }` unless `status === "published"`, `isApprovedPublic === true`, and linked media is `public` |

Private collections (`admins`, `sessions`, `messages`) are never exposed under `/api/public/*`.

---

## Implemented Admin Auth & CRUD Endpoints (Phase 4)

### Auth (`/api/auth/*`)

All auth routes require MongoDB connectivity (`503 DATABASE_UNAVAILABLE` if offline). Login fails closed (`503 AUTH_NOT_CONFIGURED`) if `SESSION_SECRET` (32+ chars) or `ADMIN_USERNAME` is absent.

| Method | Path | Behavior |
| :--- | :--- | :--- |
| `POST` | `/api/auth/login` | Rate-limited (`10`/15m), Origin-checked. Validates username/password (constant-time bcrypt), rotates any existing session cookie, creates a durable MongoDB session cookie (`HttpOnly`, `SameSite=Lax`, `Secure` + `__Host-` in prod, `30m` idle / `8h` max) and returns HMAC-derived `csrfToken`. |
| `GET` | `/api/auth/me` | Returns authenticated owner metadata and recomputed `csrfToken`. |
| `POST` | `/api/auth/logout` | Requires Origin + session + `X-CSRF-Token`. Deletes server-side session and clears cookie. |
| `POST` | `/api/auth/change-password` | Requires Origin + session + `X-CSRF-Token` + current password check. Updates hash and revokes all other active sessions. |

### Protected Admin API (`/api/admin/*`)

Every route requires a valid durable session cookie (`401` otherwise). All mutating requests (`POST`/`PATCH`/`DELETE`) also require matching `Origin` and `X-CSRF-Token` (`403` otherwise).

- `GET /api/admin/overview` — live collection counts, `authConfigured`, `authMode`, and `storageProvider` (`"local"` or `"object"`)
- `GET/PATCH /api/admin/profile`, `/api/admin/settings`, `/api/admin/resume` — singleton edits
- `PATCH /api/admin/theme` — one-click live theme switch (`midnight`, `emerald-teal`, `violet-rose`) persisted in MongoDB `settings`
- `GET/POST /api/admin/{skills,projects,experience,education,hackathons,achievements,certifications}` and `PATCH/DELETE /:id` — validated Zod CRUD with `?q=` search, `?status=` filter, duplicate-slug `409`, and explicit `$unset` when optional fields are cleared
- `GET /api/admin/messages`, `GET /api/admin/media` — real DB read views (`media` omits `storageKey`; `messages` omits `ipHash`)

---

## Implemented Media & Contact Endpoints (Phase 5)

| Method | Path | Access | Behavior |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/public/contact` | Public | Rate-limited (`5`/15m), Zod-validated, honeypot (`website`) spam trap, SHA-256 `ipHash`, persists privately to `messages`. |
| `GET` | `/api/admin/messages` | Admin | Lists inbox messages (`?status=unread\|read`, omits `ipHash`). |
| `PATCH` | `/api/admin/messages/:id` | Admin + CSRF | Toggle `isRead`. |
| `DELETE` | `/api/admin/messages/:id` | Admin + CSRF | Permanently delete message. |
| `GET` | `/api/admin/media` | Admin | Lists media metadata (omits `storageKey`). |
| `POST` | `/api/admin/media` | Admin + CSRF | Multipart upload (`multer`, 5 MB image / 10 MB PDF), magic-byte sniffed (PNG/JPEG/WebP/PDF only — SVG/HTML/executables rejected), random UUID filename, defaults to `private`, optional `targetType`/`targetId` attach. |
| `PATCH` | `/api/admin/media/:id` | Admin + CSRF | Update `altText`, `caption`, or `visibility` (`private\|public`). |
| `POST` | `/api/admin/media/:id/attach` | Admin + CSRF | Attach existing uploaded media to a compatible portfolio slot. |
| `DELETE` | `/api/admin/media/:id` | Admin + CSRF | Removes file from storage, deletes DB record, and detaches all references atomically. |
| `GET` | `/media/:id` | Public if `public`, else Admin | Streams verified bytes with `X-Content-Type-Options: nosniff`, `Cross-Origin-Resource-Policy: same-origin`, safe `Content-Disposition` (supports `?download=1`). Private media returns `403` to unauthenticated visitors. |

---

All planned Phase 1–5 API endpoints are now implemented.
