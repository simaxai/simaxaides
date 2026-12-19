import { Router } from "express";
import { z } from "zod";
import knex from "../db/knex.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { publicUser } from "../utils/policies.js";

const router = Router();
router.use(requireAuth);

/* ── GET /api/notifications ─────────────────────────────────────────────── */
router.get("/", async (req, res, next) => {
  try {
    const cursor = Number(req.query.cursor) || 0;
    const limit = Math.min(Number(req.query.limit) || 20, 50);

    let q = knex("notifications")
      .where({ user_id: req.user.id })
      .orderBy("id", "desc")
      .limit(limit)
      .select("*");
    if (cursor) q = q.where("id", "<", cursor);

    const rows = await q;
    const actorIds = [...new Set(rows.map((r) => r.actor_id).filter(Boolean))];
    const actors = actorIds.length ? await knex("users").whereIn("id", actorIds) : [];
    const actorMap = new Map(actors.map((u) => [u.id, u]));

    const [{ unread }] = await knex("notifications")
      .where({ user_id: req.user.id })
      .whereNull("read_at")
      .count("* as unread");

    res.json({
      notifications: rows.map((n) => ({
        id: n.id,
        type: n.type,
        targetId: n.target_id,
        read: Boolean(n.read_at),
        createdAt: n.created_at,
        actor: n.actor_id ? publicUser(actorMap.get(n.actor_id)) : null,
      })),
      unreadCount: Number(unread),
      nextCursor: rows.length === limit ? rows[rows.length - 1].id : null,
    });
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/notifications/read ───────────────────────────────────────── */
const readSchema = z.object({ ids: z.array(z.number().int()).max(100).optional() });

router.post("/read", validate(readSchema), async (req, res, next) => {
  try {
    let q = knex("notifications").where({ user_id: req.user.id }).whereNull("read_at");
    if (req.body.ids?.length) q = q.whereIn("id", req.body.ids);
    await q.update({ read_at: knex.fn.now() });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
