# Database Guide

## Local Development Setup

- **Database Engine**: MongoDB Community Server (local service — do **not** use MongoDB Atlas for local development).
- **Default URI**: `mongodb://127.0.0.1:27017/mishal_portfolio`
- **GUI Tool**: MongoDB Compass

### Connecting with MongoDB Compass

1. Confirm the `MongoDB` Windows service is running (`Get-Service -Name '*mongo*'`).
2. Open MongoDB Compass.
3. Connect using: `mongodb://127.0.0.1:27017/mishal_portfolio`
4. **Inspecting seeded data**: After running `npm run seed`, refresh MongoDB Compass — you will see `mishal_portfolio` containing `profiles`, `settings`, `skills` (34 docs), `projects` (3 docs), `experiences` (2 docs), `education` (3 docs), `hackathons` (2 docs), `achievements` (2 docs), `certifications` (5 docs), and `resumes` (1 draft placeholder doc).

> Never expose port `27017` to the public internet.

---

## Implemented Mongoose Schemas (Phase 3)

All 14 schemas live in `backend/src/models/` with `timestamps: true`, `versionKey: false`, explicit collection names, validation constraints, unique slugs/keys, and compound `{ status, order }` indexes where ordered. `sessions` includes a TTL index (`expireAfterSeconds: 0`) on `expiresAt`.

| Collection | Purpose | Visibility |
| :--- | :--- | :--- |
| `profiles` | Singleton public profile bio, headline, location, photo ref | Published fields only |
| `skills` | Categorized skills with optional beginner labels and display order | Published only |
| `projects` | Projects with unique `slug`, problem/solution, stack, links, status, gallery refs | Published only |
| `experiences` | Internships and experience timeline entries | Published only |
| `education` | Academic entries (optional CGPA/scores gated by owner approval) | Published only |
| `hackathons` | Hackathon event cards, organizer, date, result, genuine photo refs | Published only |
| `achievements` | Awards and distinctions with supporting media refs | Published only |
| `certifications` | Issuer, title, date, optional ID/URL, image/PDF ref | Published only |
| `resumes` | Replaceable owner-approved public resume PDF metadata | Published only |
| `media` | Upload metadata, content type, `storageProvider` (`local`/`object`), `storageKey`, visibility (`private`/`public`) | Visibility-gated |
| `settings` | Singleton public social links, active `theme` (`midnight`/`emerald-teal`/`violet-rose`), and site configuration | Published only |
| `messages` | Contact form submissions from visitors | Admin only |
| `admins` | Single owner account record (username + password hash only) | Never exposed |
| `sessions` | Durable server-side admin sessions with TTL expiry | Never exposed |

## Backup & Migration Notes

- For local backups, run `mongodump --uri="mongodb://127.0.0.1:27017/mishal_portfolio" --out="<outside-repo-path>"` (keep backups outside Git because they may contain private messages and your owner password hash).
- The seed script (`npm run seed`) is idempotent and non-destructive (`$setOnInsert`), so re-running it never overwrites owner edits made through the Admin dashboard.
- For migrating local data to MongoDB Atlas and local uploads to Cloudflare R2 without overwriting production content, follow [Deployment Guide (`docs/DEPLOYMENT.md`)](DEPLOYMENT.md).
