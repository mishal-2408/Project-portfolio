# Deployment Guide (Vercel + Render + MongoDB Atlas + Cloudflare R2)

Nothing in this repository is deployed automatically. Follow the steps below carefully when you are ready to go live. **Never commit `.env` files, Atlas URIs, R2 keys, session secrets, or your admin username/password.**

---

## 1. Architecture in Production

```text
Browser (HTTPS)
   │
   ▼
Vercel — Next.js Frontend (SITE_URL)
   │  rewrites /api/* and /media/* server-side
   │  forwards Origin, Cookie, X-CSRF-Token
   ▼
Render — Express 5 API (INTERNAL_API_URL, trust proxy = 1)
   ├──► MongoDB Atlas M0 (TLS, authenticated mongodb+srv://)
   └──► Cloudflare R2 (PRIVATE bucket, streamed via /media/:id)
```

- All browser traffic stays on `SITE_URL`, keeping `__Host-mp_sid` cookies (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`, no `Domain`) strictly same-origin.
- Every public Next.js route exports `dynamic = "force-dynamic"` and fetches with `cache: "no-store"`, so edits made in `/admin/dashboard` (content, themes, projects, images, resume PDF) appear live immediately **without redeploying** Vercel or Render.

---

## 2. MongoDB Atlas Setup & Safe Local Data Migration

1. Create a free **MongoDB Atlas M0** cluster in a region close to your Render service.
2. Under **Database Access**, create a dedicated database user with `readWrite` permission on database `mishal_portfolio` only. Save the password privately.
3. Under **Network Access**, allow connections from your Render service outbound IPs (note: Render's free tier uses shared dynamic outbound IPs; restrict IPs if your plan provides static egress, otherwise document/review the access rule carefully and rely on strong credentials + TLS).
4. Copy the `mongodb+srv://` connection string (adding `/mishal_portfolio` before `?retryWrites=true&w=majority`).

### Option A — Migrate existing local data & owner account (non-destructive)

Keep backups **outside** the Git repository (they may contain private messages and your owner password hash).

```powershell
# 1. Export your current local database (local data is NOT modified)
mongodump --uri="mongodb://127.0.0.1:27017/mishal_portfolio" --out="C:\Users\<You>\mishal-db-backup"

# 2. Import ONCE into Atlas WITHOUT --drop (never overwrites existing Atlas docs)
mongorestore --uri="mongodb+srv://<db-user>:<db-pass>@<cluster-host>/mishal_portfolio?retryWrites=true&w=majority" --nsInclude="mishal_portfolio.*" "C:\Users\<You>\mishal-db-backup\mishal_portfolio"
```

Delete the temporary local dump folder once you verify Atlas collections in MongoDB Compass, or store it encrypted offline.

### Option B — Fresh Atlas database (no local migration)

```powershell
# Temporarily set MONGODB_URI in backend/.env to your Atlas URI (do NOT commit), then:
npm run seed          # Safe $setOnInsert seed — never overwrites existing edits
npm run admin:setup   # Interactive masked prompt — run ONCE, never on every deploy
```

> **Do NOT reset the owner account on deploy.** `admin:setup` refuses to overwrite an existing `owner` document. Once live, sign in at `/admin/login` and rotate to a strong, unique password in **Settings → Change Password**.

---

## 3. Cloudflare R2 Setup & Non-Destructive Media Migration

1. In Cloudflare Dashboard → **R2 Object Storage**, create a new bucket (e.g., `mishal-portfolio-media`).
2. Keep the bucket **PRIVATE**. Do **not** enable public `r2.dev` access or attach a public custom domain — Express `/media/:id` enforces visibility gating (`private` returns `403` to visitors, `public` streams with `nosniff` and `Cross-Origin-Resource-Policy: same-origin`).
3. Create an **R2 API Token** with permission **Object Read & Write** scoped to that single bucket.
4. Note your **Account ID**, **Access Key ID**, **Secret Access Key**, and **Bucket Name**.

### Migrate existing local uploads once (non-destructive)

If you already uploaded files locally in `backend/uploads/`:

1. Temporarily set Atlas `MONGODB_URI`, `STORAGE_PROVIDER=r2`, and the `R2_*` variables in local `backend/.env`.
2. Run:
   ```powershell
   npm run migrate:media-r2 --workspace=backend
   ```
3. The script uploads any file missing from R2, updates each migrated MongoDB `media` document to `storageProvider: "object"`, skips keys already in R2, and **never deletes** files in `backend/uploads/`.
4. Restore your local `backend/.env` to `STORAGE_PROVIDER=local` and local `MONGODB_URI` afterwards if you continue developing locally.

---

## 4. Render Setup (Express Backend Web Service)

Create a new **Web Service** connected to your GitHub repository:

| Setting | Exact Value |
| :--- | :--- |
| Runtime | `Node` (Node `>= 20.19`) |
| Root Directory | *(leave blank / repository root `.`)* |
| Build Command | `npm ci && npm run build --workspace=backend` |
| Start Command | `npm run start --workspace=backend` |
| Health Check Path | `/api/health` |

Set these **Environment Variables** in Render (no quotes, no trailing slash on `FRONTEND_ORIGIN`):

- `NODE_ENV` = `production`
- `MONGODB_URI` = `mongodb+srv://<db-user>:<db-pass>@<cluster-host>/mishal_portfolio?retryWrites=true&w=majority`
- `FRONTEND_ORIGIN` = `https://<your-project>.vercel.app` *(update immediately if you attach a custom domain)*
- `SESSION_SECRET` = *(generate 32+ random bytes locally with `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`)*
- `ADMIN_USERNAME` = *(your chosen private owner username — never commit this)*
- `STORAGE_PROVIDER` = `r2`
- `UPLOAD_DIR` = `./uploads`
- `R2_ACCOUNT_ID` = *(your Cloudflare account ID)*
- `R2_ACCESS_KEY_ID` = *(your R2 token access key)*
- `R2_SECRET_ACCESS_KEY` = *(your R2 token secret key)*
- `R2_BUCKET_NAME` = *(your private bucket name)*
- `R2_KEY_PREFIX` = `portfolio`
- `HOST` = *(leave blank — defaults to `0.0.0.0` in production)*
- `TRUST_PROXY` = *(leave blank — defaults to `1` in production behind Render)*

> Note: Render's free web service tier spins down after ~15 minutes of inactivity; the first visitor after idle wakes the backend (~30–60s). `server.ts` fails fast on startup if `STORAGE_PROVIDER=r2` is missing required R2 credentials.

---

## 5. Vercel Setup (Next.js Frontend)

Import the same GitHub repository into Vercel:

| Setting | Exact Value |
| :--- | :--- |
| Framework Preset | `Next.js` |
| Root Directory | `frontend` |
| Install Command | `cd .. && npm ci` |
| Build Command | `npm run build` |
| Output Directory | *(default `.next`)* |

Set these **Environment Variables** in Vercel (Production & Preview if desired; no trailing slashes, no secrets):

- `SITE_URL` = `https://<your-project>.vercel.app`
- `INTERNAL_API_URL` = `https://<your-render-service>.onrender.com`

*(If you attach a custom domain later, update both `SITE_URL` on Vercel and `FRONTEND_ORIGIN` on Render, then redeploy.)*

---

## 6. Post-Deploy Verification Checklist

- [ ] `https://<your-project>.vercel.app/api/health` returns HTTP `200` with `status: "ok"` and `database.status: "connected"`.
- [ ] All public routes load fresh data (`/`, `/about`, `/skills`, `/projects`, `/projects/lumapath`, `/experience`, `/education`, `/hackathons`, `/achievements`, `/certifications`, `/resume`, `/contact`).
- [ ] Open DevTools → Network → sign in at `/admin/login` and confirm:
  - Response sets `__Host-mp_sid` with `HttpOnly`, `Secure`, `SameSite=Lax`, and `Path=/`.
  - Admin Overview displays `Storage: Cloudflare R2`.
  - `Origin` header passes `createOriginGuard` on `POST`/`PATCH`/`DELETE` through Vercel rewrites.
- [ ] Toggle a site theme in Admin → refresh public site → confirm theme updates immediately without redeployment (then switch back if desired).
- [ ] Upload a small test PNG in Admin → Media Library:
  - Confirm default visibility is `private` and unauthenticated `/media/:id` returns `403`.
  - Toggle to `public` → confirm `/media/:id` returns `200` with `X-Content-Type-Options: nosniff`.
  - Trigger a Render redeploy/restart and confirm the image still loads from R2.
  - Test a PDF upload if you plan to host your resume PDF (verify size passes Vercel proxy limits; keep PDFs compact).
  - Delete the test upload and confirm `/media/:id` returns `404`.
- [ ] Submit a test message on `/contact` → verify it appears in Admin → Messages → delete test message. Confirm `GET /api/public/messages` returns `404`.
- [ ] Confirm `backend/.env`, `frontend/.env.local`, and `backend/uploads/` are excluded from Git (`git status --ignored`).
- [ ] Confirm no personal phone number appears anywhere in public UI, resume PDF, or source control, and confirm `showScore` on education records matches your preference.
- [ ] Run `npm audit --audit-level=moderate` periodically and update dependencies as needed.
- [ ] **Strong password check**: Rotate your owner password in Admin → Settings if it was previously used locally, or consider re-enabling MFA/2FA for public exposure.

---

## 7. Safe Local Recovery (No HTTP Backdoor)

If locked out of Admin locally, remove the single document in `admins` and clear `sessions` via MongoDB Compass (connected to `127.0.0.1:27017` for local dev or Atlas for production), then run `npm run admin:setup` interactively from a private terminal.
