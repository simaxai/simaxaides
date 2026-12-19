import { Router } from "express";
import { z } from "zod";
import path from "path";
import knex from "../db/knex.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireVerified } from "../middleware/auth.js";
import { uploadLimiter, writeLimiter } from "../middleware/rateLimit.js";
import { upload, removeUpload } from "../utils/uploads.js";
import { LIMITS, assertNoBlockedTerms, publicUser } from "../utils/policies.js";

const router = Router();
router.use(requireAuth);

const cursorPage = (req) => {
  const cursor = Number(req.query.cursor) || 0;
  const limit = Math.min(Number(req.query.limit) || 12, 50);
  return { cursor, limit };
};

/** Serializes a post row with author, counts and viewer state. */
async function decorate(posts, viewerId) {
  if (!posts.length) return [];
  const ids = posts.map((p) => p.id);
  const userIds = [...new Set(posts.map((p) => p.user_id))];

  const authors = await knex("users").whereIn("id", userIds);
  const authorById = new Map(authors.map((u) => [u.id, u]));

  const likeCounts = await knex("likes").whereIn("post_id", ids).groupBy("post_id").select("post_id").count("* as n");
  const commentCounts = await knex("comments")
    .whereIn("post_id", ids)
    .whereNull("hidden_at")
    .groupBy("post_id")
    .select("post_id")
    .count("* as n");
  const myLikes = await knex("likes").whereIn("post_id", ids).where({ user_id: viewerId });

  const likeMap = new Map(likeCounts.map((r) => [r.post_id, Number(r.n)]));
  const commentMap = new Map(commentCounts.map((r) => [r.post_id, Number(r.n)]));
  const likedSet = new Set(myLikes.map((r) => r.post_id));

  return posts.map((p) => ({
    id: p.id,
    imageUrl: p.image_url,
    caption: p.caption,
    createdAt: p.created_at,
    likeCount: likeMap.get(p.id) || 0,
    commentCount: commentMap.get(p.id) || 0,
    likedByMe: likedSet.has(p.id),
    author: publicUser(authorById.get(p.user_id)),
    canDelete: p.user_id === viewerId,
  }));
}

/* ── POST /api/posts — create ───────────────────────────────────────────── */
const captionSchema = z.object({ caption: z.string().max(LIMITS.caption).optional() });

router.post("/", uploadLimiter, requireVerified, (req, res, next) => {
  upload.single("image")(req, res, async (err) => {
    if (err) return next(err.status ? Object.assign(err, { expected: true }) : err);
    try {
      if (!req.file) throw new AppError(400, "An image is required", "NO_FILE");

      const caption = (req.body.caption || "").trim();
      if (caption.length > LIMITS.caption) {
        removeUpload(path.posix.join("posts", req.file.filename));
        throw new AppError(400, `Caption must be ${LIMITS.caption} characters or fewer`, "CAPTION_TOO_LONG");
      }
      assertNoBlockedTerms(caption, "Caption");

      const [id] = await knex("posts").insert({
        user_id: req.user.id,
        image_url: `/uploads/posts/${req.file.filename}`,
        image_path: path.posix.join("posts", req.file.filename),
        caption: caption || null,
      });

      const post = await knex("posts").where({ id }).first();
      const [decorated] = await decorate([post], req.user.id);
      res.status(201).json({ post: decorated });
    } catch (e) {
      next(e);
    }
  });
});

/* ── GET /api/posts/feed — people you follow ────────────────────────────── */
router.get("/feed", async (req, res, next) => {
  try {
    const { cursor, limit } = cursorPage(req);
    const following = await knex("follows").where({ follower_id: req.user.id }).pluck("following_id");
    const authorIds = [...new Set([...following, req.user.id])];

    let q = knex("posts")
      .whereIn("user_id", authorIds)
      .whereNull("hidden_at")
      .orderBy("id", "desc")
      .limit(limit);
    if (cursor) q = q.where("id", "<", cursor);

    const rows = await q;
    res.json({
      posts: await decorate(rows, req.user.id),
      nextCursor: rows.length === limit ? rows[rows.length - 1].id : null,
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /api/posts/explore — recent public content ─────────────────────── */
router.get("/explore", async (req, res, next) => {
  try {
    const { cursor, limit } = cursorPage(req);
    let q = knex("posts").whereNull("hidden_at").orderBy("id", "desc").limit(limit);
    if (cursor) q = q.where("id", "<", cursor);

    const rows = await q;
    res.json({
      posts: await decorate(rows, req.user.id),
      nextCursor: rows.length === limit ? rows[rows.length - 1].id : null,
    });
  } catch (err) {
    next(err);
  }
});

/* ── GET /api/posts/:id ─────────────────────────────────────────────────── */
router.get("/:id(\\d+)", async (req, res, next) => {
  try {
    const post = await knex("posts").where({ id: Number(req.params.id) }).whereNull("hidden_at").first();
    if (!post) throw new AppError(404, "Post not found", "NOT_FOUND");
    const [decorated] = await decorate([post], req.user.id);
    res.json({ post: decorated });
  } catch (err) {
    next(err);
  }
});

/* ── DELETE /api/posts/:id — owner or moderator ─────────────────────────── */
router.delete("/:id(\\d+)", writeLimiter, async (req, res, next) => {
  try {
    const post = await knex("posts").where({ id: Number(req.params.id) }).first();
    if (!post) throw new AppError(404, "Post not found", "NOT_FOUND");
    if (post.user_id !== req.user.id && req.user.role !== "admin") {
      throw new AppError(403, "You can only delete your own posts", "FORBIDDEN");
    }

    await knex("posts").where({ id: post.id }).del();
    if (post.image_path) removeUpload(post.image_path);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/* ── POST/DELETE /api/posts/:id/like ────────────────────────────────────── */
async function setLike(req, res, next, liked) {
  try {
    const post = await knex("posts").where({ id: Number(req.params.id) }).whereNull("hidden_at").first();
    if (!post) throw new AppError(404, "Post not found", "NOT_FOUND");

    if (liked) {
      const existing = await knex("likes").where({ post_id: post.id, user_id: req.user.id }).first();
      if (!existing) {
        await knex("likes").insert({ post_id: post.id, user_id: req.user.id });
        if (post.user_id !== req.user.id) {
          await knex("notifications").insert({
            user_id: post.user_id,
            actor_id: req.user.id,
            type: "like",
            target_id: post.id,
          });
        }
      }
    } else {
      await knex("likes").where({ post_id: post.id, user_id: req.user.id }).del();
    }

    const [{ n }] = await knex("likes").where({ post_id: post.id }).count("* as n");
    res.json({ liked, likeCount: Number(n) });
  } catch (err) {
    next(err);
  }
}

router.post("/:id(\\d+)/like", writeLimiter, requireVerified, (req, res, next) => setLike(req, res, next, true));
router.delete("/:id(\\d+)/like", writeLimiter, (req, res, next) => setLike(req, res, next, false));

/* ── GET/POST /api/posts/:id/comments ───────────────────────────────────── */
router.get("/:id(\\d+)/comments", async (req, res, next) => {
  try {
    const { cursor, limit } = cursorPage(req);
    let q = knex("comments")
      .join("users", "users.id", "comments.user_id")
      .where("comments.post_id", Number(req.params.id))
      .whereNull("comments.hidden_at")
      .orderBy("comments.id", "desc")
      .limit(limit)
      .select("comments.*", "users.username", "users.display_name", "users.avatar_url", "users.email_verified_at");
    if (cursor) q = q.where("comments.id", "<", cursor);

    const rows = await q;
    res.json({
      comments: rows.map((c) => ({
        id: c.id,
        body: c.body,
        createdAt: c.created_at,
        canDelete: c.user_id === req.user.id || req.user.role === "admin",
        author: {
          username: c.username,
          displayName: c.display_name,
          avatarUrl: c.avatar_url,
          verified: Boolean(c.email_verified_at),
        },
      })),
      nextCursor: rows.length === limit ? rows[rows.length - 1].id : null,
    });
  } catch (err) {
    next(err);
  }
});

const commentSchema = z.object({ body: z.string().min(1).max(LIMITS.comment) });

router.post("/:id(\\d+)/comments", writeLimiter, requireVerified, validate(commentSchema), async (req, res, next) => {
  try {
    const post = await knex("posts").where({ id: Number(req.params.id) }).whereNull("hidden_at").first();
    if (!post) throw new AppError(404, "Post not found", "NOT_FOUND");

    const body = req.body.body.trim();
    assertNoBlockedTerms(body, "Comment");

    const [id] = await knex("comments").insert({ post_id: post.id, user_id: req.user.id, body });

    if (post.user_id !== req.user.id) {
      await knex("notifications").insert({
        user_id: post.user_id,
        actor_id: req.user.id,
        type: "comment",
        target_id: post.id,
      });
    }

    res.status(201).json({
      comment: {
        id,
        body,
        createdAt: new Date().toISOString(),
        canDelete: true,
        author: {
          username: req.user.username,
          displayName: req.user.display_name,
          avatarUrl: req.user.avatar_url,
          verified: Boolean(req.user.email_verified_at),
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

/* ── DELETE /api/posts/:id/comments/:commentId ──────────────────────────── */
router.delete("/:id(\\d+)/comments/:commentId(\\d+)", writeLimiter, async (req, res, next) => {
  try {
    const comment = await knex("comments").where({ id: Number(req.params.commentId) }).first();
    if (!comment || comment.post_id !== Number(req.params.id)) {
      throw new AppError(404, "Comment not found", "NOT_FOUND");
    }
    if (comment.user_id !== req.user.id && req.user.role !== "admin") {
      throw new AppError(403, "You can only delete your own comments", "FORBIDDEN");
    }
    await knex("comments").where({ id: comment.id }).del();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
