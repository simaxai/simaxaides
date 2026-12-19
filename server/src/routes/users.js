import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import path from "path";
import knex from "../db/knex.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireVerified } from "../middleware/auth.js";
import { uploadLimiter, writeLimiter } from "../middleware/rateLimit.js";
import { upload, removeUpload } from "../utils/uploads.js";
import {
  LIMITS,
  assertNoBlockedTerms,
  assertPasswordStrength,
  assertUsername,
  normalizeUsername,
  publicUser,
} from "../utils/policies.js";
import { hashToken } from "../utils/tokens.js";

const router = Router();

router.use(requireAuth);

const cursorPage = (req) => {
  const cursor = Number(req.query.cursor) || 0;
  const limit = Math.min(Number(req.query.limit) || 12, 50);
  return { cursor, limit };
};

async function countsFor(userId) {
  const [posts] = await knex("posts").where({ user_id: userId }).whereNull("hidden_at").count("* as n");
  const [followers] = await knex("follows").where({ following_id: userId }).count("* as n");
  const [following] = await knex("follows").where({ follower_id: userId }).count("* as n");
  return {
    posts: Number(posts.n),
    followers: Number(followers.n),
    following: Number(following.n),
  };
}

/* ── GET /api/users/search?q= ───────────────────────────────────────────── */
router.get("/search", validate(z.object({ q: z.string().min(1).max(LIMITS.searchQuery) }), "query"), async (req, res, next) => {
  try {
    const q = String(req.query.q).trim().toLowerCase();
    const rows = await knex("users")
      .where((b) => b.where("username", "like", `${q}%`).orWhere("display_name", "like", `%${q}%`))
      .whereNull("suspended_until")
      .orderBy("username")
      .limit(20);

    const ids = rows.map((u) => u.id);
    const rels = ids.length
      ? await knex("follows").where({ follower_id: req.user.id }).whereIn("following_id", ids)
      : [];
    const followingSet = new Set(rels.map((r) => r.following_id));

    res.json({ users: rows.map((u) => ({ ...publicUser(u), isFollowing: followingSet.has(u.id) })) });
  } catch (err) {
    next(err);
  }
});

/* ── GET /api/users — recently joined accounts ──────────────────────────── */
router.get("/", async (req, res, next) => {
  try {
    const rows = await knex("users")
      .whereNull("suspended_until")
      .orderBy("id", "desc")
      .limit(12);
    res.json({ users: rows.map(publicUser) });
  } catch (err) {
    next(err);
  }
});

/* ── GET /api/users/:username ───────────────────────────────────────────── */
router.get("/:username", async (req, res, next) => {
  try {
    const username = normalizeUsername(req.params.username);
    const user = await knex("users").where({ username }).first();
    if (!user) throw new AppError(404, "User not found", "NOT_FOUND");

    const isMe = user.id === req.user.id;
    const [rel] = await knex("follows")
      .where({ follower_id: req.user.id, following_id: user.id })
      .limit(1);

    res.json({
      user: publicUser(user),
      counts: await countsFor(user.id),
      isMe,
      isFollowing: Boolean(rel),
      ...(user.role === "admin" ? { isModerator: true } : {}),
    });
  } catch (err) {
    next(err);
  }
});

/* ── PATCH /api/users/me — profile edit ─────────────────────────────────── */
const updateSchema = z.object({
  displayName: z.string().min(2).max(LIMITS.displayName).optional(),
  bio: z.string().max(LIMITS.bio).nullable().optional(),
  username: z.string().min(3).max(30).optional(),
});

router.patch("/me", writeLimiter, validate(updateSchema), async (req, res, next) => {
  try {
    const patch = {};

    if (req.body.username !== undefined) {
      const username = normalizeUsername(req.body.username);
      if (username !== req.user.username) {
        assertUsername(username);
        const taken = await knex("users").where({ username }).first();
        if (taken) throw new AppError(409, "That username is already taken", "USERNAME_TAKEN");
      }
      patch.username = username;
    }

    if (req.body.displayName !== undefined) {
      assertNoBlockedTerms(req.body.displayName, "Display name");
      patch.display_name = req.body.displayName.trim();
    }

    if (req.body.bio !== undefined) {
      assertNoBlockedTerms(req.body.bio || "", "Bio");
      patch.bio = (req.body.bio || "").trim() || null;
    }

    if (Object.keys(patch).length) {
      patch.updated_at = knex.fn.now();
      await knex("users").where({ id: req.user.id }).update(patch);
    }

    const user = await knex("users").where({ id: req.user.id }).first();
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/users/me/avatar — image upload ───────────────────────────── */
router.post("/me/avatar", uploadLimiter, (req, res, next) => {
  upload.single("avatar")(req, res, async (err) => {
    if (err) return next(err.status ? Object.assign(err, { expected: true }) : err);
    try {
      if (!req.file) throw new AppError(400, "No image provided", "NO_FILE");

      const old = req.user.avatar_url;
      const rel = path.posix.join("avatars", req.file.filename);
      await knex("users").where({ id: req.user.id }).update({
        avatar_url: `/uploads/${rel}`,
        updated_at: knex.fn.now(),
      });

      // Best-effort cleanup of the previous avatar file.
      if (old && old.startsWith("/uploads/avatars/")) {
        removeUpload(old.replace("/uploads/", ""));
      }

      const user = await knex("users").where({ id: req.user.id }).first();
      res.json({ user: publicUser(user) });
    } catch (e) {
      next(e);
    }
  });
});

/* ── POST/PATCH /api/users/me/password ──────────────────────────────────── */
const passwordSchema = z.object({
  currentPassword: z.string().min(1).max(LIMITS.passwordMax),
  newPassword: z.string().min(1).max(LIMITS.passwordMax),
});

router.patch("/me/password", writeLimiter, validate(passwordSchema), async (req, res, next) => {
  try {
    const ok = await bcrypt.compare(req.body.currentPassword, req.user.password_hash);
    if (!ok) throw new AppError(400, "Current password is incorrect", "INVALID_CREDENTIALS");

    assertPasswordStrength(req.body.newPassword);
    const hash = await bcrypt.hash(req.body.newPassword, 12);

    await knex("users").where({ id: req.user.id }).update({
      password_hash: hash,
      updated_at: knex.fn.now(),
    });
    // A password change revokes every other session — stolen access dies here.
    await knex("sessions")
      .where({ user_id: req.user.id })
      .whereNot({ refresh_token_hash: hashToken(req.cookies?.simaxa_rt || "\u0000") })
      .update({ revoked_at: knex.fn.now() });

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/* ── GET /api/users/:username/posts ─────────────────────────────────────── */
router.get("/:username/posts", async (req, res, next) => {
  try {
    const user = await knex("users").where({ username: normalizeUsername(req.params.username) }).first();
    if (!user) throw new AppError(404, "User not found", "NOT_FOUND");

    const { cursor, limit } = cursorPage(req);
    let q = knex("posts")
      .where({ user_id: user.id })
      .whereNull("hidden_at")
      .orderBy("id", "desc")
      .limit(limit);
    if (cursor) q = q.where("id", "<", cursor);

    const rows = await q;
    res.json({
      posts: rows.map((p) => ({ id: p.id, imageUrl: p.image_url, caption: p.caption, createdAt: p.created_at })),
      nextCursor: rows.length === limit ? rows[rows.length - 1].id : null,
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /api/users/:username/followers | following ─────────────────────── */
async function relationList(req, res, next, column) {
  try {
    const user = await knex("users").where({ username: normalizeUsername(req.params.username) }).first();
    if (!user) throw new AppError(404, "User not found", "NOT_FOUND");

    const rows = await knex("follows")
      .join("users", "users.id", `follows.${column}`)
      .where(`follows.${column === "follower_id" ? "following_id" : "follower_id"}`, user.id)
      .select("users.*")
      .orderBy("follows.created_at", "desc")
      .limit(100);

    res.json({ users: rows.map(publicUser) });
  } catch (err) {
    next(err);
  }
}

router.get("/:username/followers", (req, res, next) => relationList(req, res, next, "follower_id"));
router.get("/:username/following", (req, res, next) => relationList(req, res, next, "following_id"));

/* ── POST/DELETE /api/users/:username/follow ────────────────────────────── */
router.post("/:username/follow", writeLimiter, requireVerified, async (req, res, next) => {
  try {
    const target = await knex("users").where({ username: normalizeUsername(req.params.username) }).first();
    if (!target) throw new AppError(404, "User not found", "NOT_FOUND");
    if (target.id === req.user.id) throw new AppError(400, "You cannot follow yourself", "SELF_FOLLOW");

    const existing = await knex("follows")
      .where({ follower_id: req.user.id, following_id: target.id })
      .first();
    if (!existing) {
      await knex("follows").insert({ follower_id: req.user.id, following_id: target.id });
      if (target.id !== req.user.id) {
        await knex("notifications").insert({
          user_id: target.id,
          actor_id: req.user.id,
          type: "follow",
        });
      }
    }
    res.json({ following: true });
  } catch (err) {
    next(err);
  }
});

router.delete("/:username/follow", writeLimiter, async (req, res, next) => {
  try {
    const target = await knex("users").where({ username: normalizeUsername(req.params.username) }).first();
    if (!target) throw new AppError(404, "User not found", "NOT_FOUND");

    await knex("follows")
      .where({ follower_id: req.user.id, following_id: target.id })
      .del();
    res.json({ following: false });
  } catch (err) {
    next(err);
  }
});

export default router;
