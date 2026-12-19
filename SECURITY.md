# Security Policy

## Reporting a vulnerability

Email **security@simaxa.example** with a description and reproduction steps. We acknowledge
reports within 72 hours and will coordinate a fix and advisory before any public disclosure.
Please do not open public GitHub issues for security vulnerabilities.

## Supported versions

The `main` branch receives security fixes. Deployments should always run the latest release.

## How Simaxa is secured

### Authentication & sessions
- Passwords hashed with **bcrypt, cost 12**; plaintext passwords are never stored or logged.
- Password policy: 10–128 characters, at least one letter and one number.
- Access tokens are short-lived JWTs (15 min) held **in memory only** — never in localStorage.
- Refresh tokens are random 48-byte values, stored **only as SHA-256 hashes**, delivered in an
  `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie scoped to `/api/auth`.
- Refresh tokens **rotate on every use**; the presented token is revoked first, so replay of a
  captured token fails (verified by the smoke suite).
- Password changes revoke every other session.
- Login errors are deliberately ambiguous (same message for unknown user and wrong password).

### Account integrity — "no fake accounts"
- Unique, lowercase-normalized email and username with server-side reserved-name blocking
  (`admin`, `support`, `official`, …) and handle syntax rules (3–30 chars, `a-z 0-9 . _`).
- **Email verification is mandatory** before posting, commenting or following (HTTP 403
  `EMAIL_NOT_VERIFIED` otherwise). Codes are 6 digits, expire in 15 minutes, hash-stored,
  capped at 5 attempts, with a 60-second resend cooldown.
- Registration is rate-limited (10/hour/IP); login and code endpoints have their own limits.
- Moderator accounts come only from the `ADMIN_EMAILS` allowlist.

### Application hardening
- **helmet** sets CSP (no inline scripts, no framing, no MIME sniffing), referrer policy and
  same-origin resource policy on every response.
- **Origin guard**: state-changing requests with an `Origin` header must match the request host
  or an explicit `ALLOWED_ORIGINS` entry (CSRF defence on top of `SameSite` cookies).
- **Zod validation** on every request body/query; unknown keys are stripped.
- **Tiered rate limits**: global 600/15 min, writes 30/min, uploads 12/min, auth 30/15 min.
- **Uploads**: JPEG/PNG/WebP/GIF only, 5 MB cap, cryptographically random filenames, stored
  outside the web root pattern with no user-controlled path segments; delete paths are
  constrained to the uploads directory.
- Errors return generic messages in production; stack traces and SQL never leave the server.
- Central error handler maps known failure modes to safe, stable error codes.

### Data & infrastructure
- SQLite by default (dev); PostgreSQL for production — both accessed through Knex with
  parameterized queries only (no string-built SQL anywhere in the codebase).
- Uploaded media and the database live on volumes in Docker deployments; swap the uploads
  directory for S3/GCS by pointing the static mount at a mounted bucket or CDN origin
  (see `docs/DEPLOYMENT.md`).
- The service binds `0.0.0.0` behind your TLS terminator; set `trust proxy` semantics via
  Express so rate limits see real client IPs.
- Health endpoint (`/api/health`) for load-balancer and uptime probes.

### Moderation & abuse controls
- Every post, comment and profile is reportable; reports are reviewed in an admin-only queue.
- Resolving a report sets `hidden_at` on the content — it disappears from every feed, grid
  and profile instantly; user targets are suspended for 30 days.
- `BLOCKED_TERMS` (env-configurable) filters configured terms from all user text fields.
- No seeded users, no fake engagement: the product ships with an empty feed and honest
  empty states.
