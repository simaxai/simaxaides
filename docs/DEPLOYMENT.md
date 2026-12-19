# Deploying Simaxa

Simaxa is a single stateless Node process plus a database and a media directory. That shape
deploys anywhere. This guide covers Docker first, then the major clouds, then scaling.

## 1. Environment contract

Everything is configured through environment variables (see `.env.example`):

| Variable | Required | Notes |
|---|---|---|
| `NODE_ENV=production` | ✅ | enables strict cookie flags, error sanitization |
| `ACCESS_TOKEN_SECRET` | ✅ | `openssl rand -hex 32` |
| `REFRESH_TOKEN_SECRET` | ✅ | `openssl rand -hex 32` (different value!) |
| `SMTP_URL` | ✅ | without it new accounts cannot verify in production |
| `SMTP_FROM` | ✅ | e.g. `Simaxa <no-reply@yourdomain.com>` |
| `DB_CLIENT=pg` + `DATABASE_URL` | ✅ for Postgres | e.g. `postgres://user:pass@host:5432/simaxa` |
| `ADMIN_EMAILS` | recommended | moderator accounts, comma separated |
| `ALLOWED_ORIGINS` | if API is cross-origin | comma separated origins |
| `BLOCKED_TERMS` | optional | comma separated filtered terms |
| `MAX_UPLOAD_MB` | optional | default `5` |
| `PORT` | optional | default `3001` |

Migrations run automatically on boot — there is no separate deploy step.

## 2. Docker (fastest path)

```bash
cp .env.example .env        # fill in secrets; SMTP optional for local testing
docker compose up --build   # app :3000 + PostgreSQL 16
```

`docker-compose.yml` provisions:

- `db` — PostgreSQL with a persistent volume and healthcheck
- `web` — multi-stage image: builds the SPA, prunes dev dependencies, runs the API,
  persists `/app/server/uploads` on a volume

Backups: `docker compose exec db pg_dump -U simaxa simaxa > backup.sql` plus the uploads
volume. Restore is the inverse.

## 3. Cloud guides

### DigitalOcean App Platform / Railway / Render
1. Create a Postgres database from the dashboard; copy its connection URL.
2. Deploy the repo as a Node service; build `npm ci && npm run build`, start `npm start`.
3. Add the environment variables above; attach a persistent volume (or Spaces/S3 mount) at
   `/app/server/uploads`.
4. Point your domain at the service and enable its TLS certificate.

### AWS (ECS Fargate + RDS + S3)
1. Push the image built from `Dockerfile` to ECR.
2. Create an RDS PostgreSQL instance (Multi-AZ for production).
3. Create an ECS cluster/service with the image; mount an EFS filesystem at
   `/app/server/uploads` (or replace the uploads driver with S3 — see §5).
4. Put an Application Load Balancer in front (TLS termination); set `trust proxy` behaviour
   (already enabled in `app.js`).
5. Store secrets in Secrets Manager/Parameter Store and inject them as task environment.

### Google Cloud (Cloud Run + Cloud SQL)
1. `gcloud run deploy simaxa --image REGION-docker.pkg.dev/PROJECT/repo/simaxa --port 3001`
2. Connect Cloud SQL Postgres via the Cloud SQL Auth proxy (sidecar or built-in connection).
3. Set `DATABASE_URL` to the proxy socket/localhost URL and the secret env vars.
4. Mount a mounted volume or replace uploads with GCS for media.

### Kubernetes
Deploy the image as a `Deployment` with a `Service` (and `Ingress` for TLS). Use a
`StatefulSet`/managed service for Postgres, an `PersistentVolumeClaim` (or S3) for uploads,
and a `Secret` for the env vars. Two+ replicas are safe: the API is stateless (sessions live
in the database, not memory).

## 4. Production checklist

- [ ] `NODE_ENV=production`
- [ ] Both secrets ≥ 32 random characters, different from each other
- [ ] SMTP configured and a test registration verified end-to-end
- [ ] PostgreSQL instead of SQLite
- [ ] `ADMIN_EMAILS` set to the real moderator address
- [ ] TLS at the load balancer / reverse proxy
- [ ] Upload directory on persistent storage (or object storage)
- [ ] `ALLOWED_ORIGINS` set if the API is served from a different origin than the SPA
- [ ] Off-site database backups + uploads backup
- [ ] Uptime probe on `/api/health`
- [ ] `npm run smoke` passes against the deployed URL

```bash
BASE_URL=https://app.example.com npm run smoke
```

## 5. Scaling notes

- **Stateless app tier** — run N replicas behind any load balancer; refresh sessions are
  stored in the database, so any instance can serve any request.
- **Database** — SQLite is for a single node. Postgres handles the jump: enable the pool
  (`pool.max` in `server/src/db/knex.js`) and consider read replicas for feeds.
- **Media** — the local disk driver is fine to ~100k images. Beyond that, swap
  `express.static(config.uploadsDir)` for an S3/GCS bucket: upload with the AWS SDK to the
  bucket instead of `multer.diskStorage`, store the resulting object URL in `image_url`
  (the column already holds absolute URLs, so no data migration is needed), and serve the
  bucket through a CDN.
- **Feeds** — pagination is keyset-based (`id < cursor`), which stays fast at millions of
  rows; add a cache layer (Redis) for follower timelines when read load requires it.
- **Email** — SES/SendGrid/mailgun all work as `SMTP_URL` or via a small transport swap in
  `server/src/utils/mailer.js`.
