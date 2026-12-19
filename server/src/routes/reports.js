import { Router } from "express";
import { z } from "zod";
import knex from "../db/knex.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { requireAuth, requireVerified } from "../middleware/auth.js";
import { writeLimiter } from "../middleware/rateLimit.js";
import { LIMITS, REPORT_REASONS, publicUser } from "../utils/policies.js";

const router = Router();
router.use(requireAuth);

/* ── POST /api/reports — anyone can flag content ────────────────────────── */
const reportSchema = z.object({
  targetType: z.enum(["post", "comment", "user"]),
  targetId: z.number().int().positive(),
  reason: z.enum(REPORT_REASONS),
  details: z.string().max(LIMITS.reportDetails).optional(),
});

router.post("/", writeLimiter, requireVerified, validate(reportSchema), async (req, res, next) => {
  try {
    const { targetType, targetId } = req.body;

    // The reported object must actually exist.
    const table = targetType === "post" ? "posts" : targetType === "comment" ? "comments" : "users";
    const target = await knex(table).where({ id: targetId }).first();
    if (!target) throw new AppError(404, "Reported content not found", "NOT_FOUND");

    await knex("reports").insert({
      reporter_id: req.user.id,
      target_type: targetType,
      target_id: targetId,
      reason: req.body.reason,
      details: req.body.details?.trim() || null,
    });

    res.status(201).json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/* ── Moderator queue ────────────────────────────────────────────────────── */
function requireMod(req, _res, next) {
  if (req.user.role !== "admin") return next(new AppError(403, "Moderators only", "FORBIDDEN"));
  next();
}

router.get("/moderation", requireMod, async (req, res, next) => {
  try {
    const rows = await knex("reports")
      .join("users", "users.id", "reports.reporter_id")
      .orderBy("reports.id", "desc")
      .limit(100)
      .select("reports.*", "users.username as reporter_username");

    res.json({
      reports: rows.map((r) => ({
        id: r.id,
        targetType: r.target_type,
        targetId: r.target_id,
        reason: r.reason,
        details: r.details,
        status: r.status,
        reporter: r.reporter_username,
        createdAt: r.created_at,
      })),
    });
  } catch (err) {
    next(err);
  }
});

const resolveSchema = z.object({ status: z.enum(["resolved", "dismissed"]) });

/**
 * Resolving a report hides the offending content immediately (moderation
 * kill-switch) and closes the ticket.
 */
router.patch("/moderation/:id(\\d+)", requireMod, validate(resolveSchema), async (req, res, next) => {
  try {
    const report = await knex("reports").where({ id: Number(req.params.id) }).first();
    if (!report) throw new AppError(404, "Report not found", "NOT_FOUND");

    await knex("reports")
      .where({ id: report.id })
      .update({ status: req.body.status, resolved_at: knex.fn.now() });

    if (req.body.status === "resolved") {
      if (report.target_type === "post") await knex("posts").where({ id: report.target_id }).update({ hidden_at: knex.fn.now() });
      if (report.target_type === "comment") await knex("comments").where({ id: report.target_id }).update({ hidden_at: knex.fn.now() });
      if (report.target_type === "user") {
        await knex("users").where({ id: report.target_id }).update({ suspended_until: new Date(Date.now() + 30 * 24 * 3600 * 1000) });
      }
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
