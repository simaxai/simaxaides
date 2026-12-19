# Simaxa API reference

Base URL: `/api` · All request bodies are JSON (`Content-Type: application/json`) unless
noted · Authentication: `Authorization: Bearer <accessToken>` (issued by register/login/
refresh) · Errors: `{ "error": "<message>", "code": "<STABLE_CODE>" }`

## Auth — `/api/auth`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/register` | — | Create account. Body: `email`, `username`, `displayName`, `password`. Returns `{ accessToken, user, requiresVerification, devCode? }` and sets the refresh cookie. Rate limit: 10/hour/IP. |
| POST | `/login` | — | Body: `identifier` (email **or** username), `password`. Returns `{ accessToken, user }` + refresh cookie. |
| POST | `/refresh` | cookie | Rotates the refresh token; returns a new `accessToken` and sets a new cookie. Replayed tokens are rejected with `401`. |
| POST | `/logout` | cookie | Revokes the current session and clears the cookie. |
| GET | `/me` | ✅ | Current user. |
| POST | `/verify-email` | ✅ | Body: `code` (6 digits). Marks the address verified. Errors: `CODE_EXPIRED`, `CODE_INVALID`, `CODE_LOCKED`. |
| POST | `/resend-code` | ✅ | Issues a new code (60 s cooldown → `429`). |

## Users — `/api/users`

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/search?q=` | ✅ | Up to 20 users by username prefix / display name. Includes `isFollowing`. |
| GET | `/:username` | ✅ | Profile: `{ user, counts: { posts, followers, following }, isMe, isFollowing }`. |
| PATCH | `/me` | ✅ | Update `displayName`, `bio` (≤160), `username` (uniqueness re-checked). |
| POST | `/me/avatar` | ✅ | `multipart/form-data`, field `avatar`, image ≤5 MB (JPEG/PNG/WebP/GIF). |
| PATCH | `/me/password` | ✅ | `{ currentPassword, newPassword }` — revokes all other sessions. |
| GET | `/:username/posts` | ✅ | Post grid, keyset paginated (`cursor`, `limit`). |
| GET | `/:username/followers` · `/following` | ✅ | Relation lists (max 100). |
| POST | `/:username/follow` | ✅ verified | Follow (idempotent). Notifies the target. |
| DELETE | `/:username/follow` | ✅ | Unfollow. |

## Posts — `/api/posts`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | ✅ verified | `multipart/form-data`: `image` (file), `caption` (≤2200). → `{ post }` |
| GET | `/feed` | ✅ | Posts from followed users + yourself. `cursor`/`limit` keyset pagination. |
| GET | `/explore` | ✅ | All recent non-hidden posts. |
| GET | `/:id` | ✅ | Single post with author, counts and `likedByMe`. |
| DELETE | `/:id` | ✅ owner/mod | Deletes post + image file. |
| POST · DELETE | `/:id/like` | ✅ (POST: verified) | Toggle like → `{ liked, likeCount }`. Notifies the author. |
| GET | `/:id/comments` | ✅ | Comments newest-first, paginated. |
| POST | `/:id/comments` | ✅ verified | `{ body }` ≤500 chars → `{ comment }`. Notifies the author. |
| DELETE | `/:id/comments/:commentId` | ✅ owner/mod | Delete a comment. |

## Notifications — `/api/notifications`

| Method | Path | Auth | Description |
|---|---|---|---|
| GET | `/` | ✅ | `{ notifications, unreadCount, nextCursor }` — `like`, `comment`, `follow` events. |
| POST | `/read` | ✅ | `{ ids?: number[] }` — mark given (or all) as read. |

## Reports & moderation — `/api/reports`

| Method | Path | Auth | Description |
|---|---|---|---|
| POST | `/` | ✅ verified | `{ targetType: post\|comment\|user, targetId, reason, details? }` — reasons: `spam, harassment, hate, violence, nudity, scam, impersonation, other`. |
| GET | `/moderation` | 🔒 admin | Review queue (latest 100). |
| PATCH | `/moderation/:id` | 🔒 admin | `{ status: resolved\|dismissed }` — **resolving hides the target content everywhere**; user targets are suspended 30 days. |

## Health — `/api/health`

`GET` → `{ ok: true, service: "simaxa", time }` (no auth, for probes).

## Status codes

| Code | Meaning |
|---|---|
| `400` | `VALIDATION_ERROR` (with `issues[]`), `INVALID_USERNAME`, `WEAK_PASSWORD`, `BLOCKED_TERM`, `CODE_*` |
| `401` | `UNAUTHORIZED`, `INVALID_CREDENTIALS` |
| `403` | `EMAIL_NOT_VERIFIED`, `FORBIDDEN`, `SUSPENDED`, `ORIGIN_BLOCKED` |
| `404` | `NOT_FOUND` |
| `409` | `EMAIL_TAKEN`, `USERNAME_TAKEN`, `CONFLICT` |
| `413` | `FILE_TOO_LARGE` |
| `429` | `RATE_LIMITED` |
| `500` | `INTERNAL` (message never leaks internals) |

The end-to-end contract is enforced by `scripts/smoke.mjs` (`npm run smoke`).
