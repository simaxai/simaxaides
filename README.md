# Simaxa

**A secure, Instagram-style social network where every account belongs to a verified human.**

Simaxa is a complete, ready-to-deploy social media application: photo feed, explore, profiles, follows, likes, comments, notifications, search, reporting and a human moderation queue — wrapped in strict rules and hardened security. It ships with **zero fake accounts and zero seeded content**, by design.

```
┌──────────────┐      ┌─────────────────────────────────────────┐
│  React SPA   │ ───► │  Express API  (/api/*)                  │
│  (Vite build)│      │  auth · users · posts · notifications   │
└──────────────┘      │  reports · moderation                   │
   served by          └──────────┬──────────────┬───────────────┘
   Express in                    │              │
   production               Knex queries   /uploads (media)
                                 │              │
                          ┌──────▼──────┐  local volume or
                          │ SQLite /    │  object storage (S3/GCS)
                          │ PostgreSQL  │
                          └─────────────┘
```

## Features

- **Real people only** — registration requires a unique email + username, email verification before any content can be published, reserved-name protection, and per-IP rate limits. No bots, no burner accounts, no impersonation.
- **Full social loop** — home feed (following), explore grid, user search, image posts with captions, likes, threaded-free flat comments, follows, follower/following lists, profiles with stats, notifications.
- **Moderation built in** — every post/comment/profile has a report button; moderators get a review queue; resolving a report instantly hides the offending content from every feed (`hidden_at` kill-switch) and can suspend accounts for 30 days.
- **Rules & Safety page** — the full community policy ships with the product at `/rules` (authenticity, content standards, enforcement ladder, privacy).
- **Security hardening**
  - bcrypt (cost 12) password hashing, strong password policy
  - short-lived JWT access tokens **in memory only** + rotating, revocable refresh tokens stored as SHA-256 hashes in an httpOnly `SameSite=Lax` cookie
  - sessions revoke on password change; replayed refresh tokens are rejected
  - helmet (CSP, frame denial, MIME-sniffing protection), strict origin checks on state-changing requests, Zod validation on every endpoint
  - tiered rate limits (auth, registration, writes, uploads), upload MIME allowlist, randomized filenames, no user-controlled paths
- **Email verification codes** — 6-digit codes with expiry, attempt limits and resend cooldown; pluggable SMTP (in development the code is returned by the API so the flow is testable).
- **Runs anywhere** — SQLite for zero-config local dev, PostgreSQL via the same Knex migrations for production; single-container Docker deployment included.

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 19, TypeScript, Vite 7, Tailwind CSS 4, React Router 7 |
| Backend | Node.js 22, Express 4, Zod, JSONWebToken, Helmet, express-rate-limit, Multer |
| Database | SQLite (dev) / PostgreSQL (prod) via Knex migrations |
| Email | Nodemailer (SMTP), dev fallback |
| Tests | `scripts/smoke.mjs` — 34-assertion end-to-end API suite |

## Quick start (local)

```bash
git clone https://github.com/simaxai/simaxaides.git
cd simaxaides
npm install

# development: API on :3001 with hot reload + web on :5173 with proxy
npm run dev

# or production-style single server on :3001 (serves the built SPA + API)
npm run build && npm start
```

Open http://localhost:5173 (dev) or http://localhost:3001 (built). No SMTP needed locally — the verification code is returned by the register API and shown in the UI.

Run the end-to-end suite against a running server:

```bash
npm run smoke
```

## Configuration

Copy `.env.example` to `.env` and adjust. The important knobs:

| Variable | Purpose |
|---|---|
| `ACCESS_TOKEN_SECRET` / `REFRESH_TOKEN_SECRET` | **Required in production** (≥ 32 chars, `openssl rand -hex 32`) |
| `DB_CLIENT` / `DB_FILE` / `DATABASE_URL` | `sqlite` (default) or `pg` |
| `ADMIN_EMAILS` | Emails that receive the moderator role on registration |
| `SMTP_URL` / `SMTP_FROM` | Email delivery for verification codes (required in production) |
| `ALLOWED_ORIGINS` | Extra origins allowed to call the API with credentials |
| `BLOCKED_TERMS` | Comma-separated terms filtered from captions/comments/bios |
| `MAX_UPLOAD_MB` | Upload size cap (default 5) |

## Production deployment

```bash
cp .env.example .env            # fill in secrets + SMTP
npm ci && npm run build
NODE_ENV=production npm start
```

Or with Docker (app + PostgreSQL):

```bash
docker compose up --build       # http://localhost:3000
```

Full guides: [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) (Docker, AWS, GCP, DigitalOcean, scaling notes), [`docs/API.md`](docs/API.md) (endpoint reference).

## Project structure

```
├── src/                    # React SPA
│   ├── components/         # Layout, PostCard, Avatar, FollowButton, ReportButton…
│   ├── pages/              # Login, Register, Verify, Feed, Explore, Create,
│   │                       # PostDetail, Profile, Notifications, Search,
│   │                       # Settings, Rules, NotFound
│   └── lib/                # API client (silent refresh), auth context, format utils
├── server/src/
│   ├── app.js              # Express app: security headers, routes, SPA serving
│   ├── index.js            # entrypoint (migrations run automatically on boot)
│   ├── config.js           # env validation, secrets, feature flags
│   ├── db/                 # Knex instance + migrations
│   ├── middleware/         # auth, rate limits, origin guard, validation, errors
│   ├── routes/             # auth, users, posts, notifications, reports
│   └── utils/              # tokens, policies (rules), mailer, uploads
├── scripts/smoke.mjs       # end-to-end API test suite
├── Dockerfile              # multi-stage production image
└── docker-compose.yml      # app + PostgreSQL
```

## The rules, in short

1. **One human, one account** — real email, verified before posting.
2. **Your content, your responsibility** — no hate, harassment, nudity, scams or stolen media.
3. **Moderation is human** — every report is reviewed; severe offences mean an immediate ban.
4. **Your data is yours** — never sold, deletable at any time.

The complete policy ships in the product at `/rules` and in [`SECURITY.md`](SECURITY.md).

## License

[MIT](LICENSE)
