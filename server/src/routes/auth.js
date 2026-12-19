import { Router } from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import knex from "../db/knex.js";
import { config } from "../config.js";
import { AppError } from "../middleware/error.js";
import { validate } from "../middleware/validate.js";
import { requireAuth } from "../middleware/auth.js";
import { authLimiter, registerLimiter, writeLimiter } from "../middleware/rateLimit.js";
import {
  assertNoBlockedTerms,
  assertPasswordStrength,
  assertUsername,
  normalizeEmail,
  normalizeUsername,
  publicUser,
  LIMITS,
} from "../utils/policies.js";
import {
  hashCode,
  hashToken,
  newRefreshToken,
  newVerificationCode,
  refreshExpiryDate,
  signAccessToken,
} from "../utils/tokens.js";
import { sendVerificationCode } from "../utils/mailer.js";

const router = Router();

const COOKIE = "simaxa_rt";

function setRefreshCookie(res, token) {
  res.cookie(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: config.isProduction,
    path: "/api/auth",
    maxAge: config.refreshTtlDays * 24 * 60 * 60 * 1000,
  });
}

async function createSession(user, req) {
  const token = newRefreshToken();
  await knex("sessions").insert({
    user_id: user.id,
    refresh_token_hash: hashToken(token),
    user_agent: (req.headers["user-agent"] || "").slice(0, 256),
    ip: req.ip || null,
    expires_at: refreshExpiryDate(),
  });
  return token;
}

async function issueTokens(user, req, res) {
  const refreshToken = await createSession(user, req);
  setRefreshCookie(res, refreshToken);
  return { accessToken: signAccessToken(user), user: publicUser(user) };
}

async function issueVerificationCode(email) {
  const code = newVerificationCode();
  await knex("email_codes").insert({
    email,
    code_hash: hashCode(code),
    purpose: "register",
    expires_at: new Date(Date.now() + 15 * 60 * 1000),
  });
  const { delivered } = await sendVerificationCode(email, code);
  return { code, delivered };
}

/* ── POST /api/auth/register ────────────────────────────────────────────── */
const registerSchema = z.object({
  email: z.string().email().max(254),
  username: z.string().min(3).max(30),
  displayName: z.string().min(2).max(LIMITS.displayName),
  password: z.string().min(1).max(LIMITS.passwordMax),
});

router.post("/register", registerLimiter, validate(registerSchema), async (req, res, next) => {
  try {
    const email = normalizeEmail(req.body.email);
    const username = normalizeUsername(req.body.username);

    // Strict identity rules — one human, one account.
    assertUsername(username);
    assertPasswordStrength(req.body.password);
    assertNoBlockedTerms(req.body.displayName, "Display name");
    assertNoBlockedTerms(req.body.bio || "", "Bio");

    const emailTaken = await knex("users").where({ email }).first();
    if (emailTaken) throw new AppError(409, "An account with this email already exists", "EMAIL_TAKEN");
    const usernameTaken = await knex("users").where({ username }).first();
    if (usernameTaken) throw new AppError(409, "That username is already taken", "USERNAME_TAKEN");

    const passwordHash = await bcrypt.hash(req.body.password, 12);
    const role = config.adminEmails.includes(email) ? "admin" : "user";

    const [id] = await knex("users").insert({
      username,
      email,
      password_hash: passwordHash,
      display_name: req.body.displayName.trim(),
      role,
    });

    const user = await knex("users").where({ id }).first();
    const { code, delivered } = await issueVerificationCode(email);
    const tokens = await issueTokens(user, req, res);

    // Development convenience: without SMTP configured the code is returned
    // once so the verification flow can be exercised locally.
    res.status(201).json({
      ...tokens,
      requiresVerification: true,
      ...(config.devCodes && !delivered ? { devCode: code } : {}),
    });
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/auth/login ───────────────────────────────────────────────── */
const loginSchema = z.object({
  identifier: z.string().min(3).max(254), // email or username
  password: z.string().min(1).max(LIMITS.passwordMax),
});

router.post("/login", authLimiter, validate(loginSchema), async (req, res, next) => {
  try {
    const id = req.body.identifier.trim().toLowerCase();
    const user = await knex("users")
      .where({ email: id })
      .orWhere({ username: id })
      .first();

    if (!user) throw new AppError(401, "Incorrect username/email or password", "INVALID_CREDENTIALS");

    const ok = await bcrypt.compare(req.body.password, user.password_hash);
    if (!ok) throw new AppError(401, "Incorrect username/email or password", "INVALID_CREDENTIALS");

    if (user.suspended_until && new Date(user.suspended_until) > new Date()) {
      throw new AppError(403, "This account is suspended", "SUSPENDED");
    }

    res.json(await issueTokens(user, req, res));
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/auth/refresh — rotates the refresh token ─────────────────── */
router.post("/refresh", async (req, res, next) => {
  try {
    const incoming = req.cookies?.[COOKIE];
    if (!incoming) throw new AppError(401, "No session", "UNAUTHORIZED");

    const session = await knex("sessions").where({ refresh_token_hash: hashToken(incoming) }).first();
    if (!session || session.revoked_at || new Date(session.expires_at) < new Date()) {
      res.clearCookie(COOKIE, { path: "/api/auth" });
      throw new AppError(401, "Session expired", "UNAUTHORIZED");
    }

    const user = await knex("users").where({ id: session.user_id }).first();
    if (!user) throw new AppError(401, "Account no longer exists", "UNAUTHORIZED");

    // Rotation: the presented token is burned and replaced.
    await knex("sessions").where({ id: session.id }).update({
      revoked_at: knex.fn.now(),
      last_used_at: knex.fn.now(),
    });

    res.json(await issueTokens(user, req, res));
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/auth/logout — revokes the current session ────────────────── */
router.post("/logout", async (req, res, next) => {
  try {
    const incoming = req.cookies?.[COOKIE];
    if (incoming) {
      await knex("sessions")
        .where({ refresh_token_hash: hashToken(incoming) })
        .update({ revoked_at: knex.fn.now() });
    }
    res.clearCookie(COOKIE, { path: "/api/auth" });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

/* ── GET /api/auth/me ───────────────────────────────────────────────────── */
router.get("/me", requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

/* ── POST /api/auth/verify-email ────────────────────────────────────────── */
const verifySchema = z.object({ code: z.string().length(6) });

router.post("/verify-email", requireAuth, writeLimiter, validate(verifySchema), async (req, res, next) => {
  try {
    if (req.user.email_verified_at) return res.json({ user: publicUser(req.user) });

    const record = await knex("email_codes")
      .where({ email: req.user.email, purpose: "register" })
      .orderBy("id", "desc")
      .first();

    if (!record || new Date(record.expires_at) < new Date()) {
      throw new AppError(400, "That code has expired — request a new one", "CODE_EXPIRED");
    }
    if (record.attempts >= 5) {
      await knex("email_codes").where({ id: record.id }).del();
      throw new AppError(429, "Too many attempts — request a new code", "CODE_LOCKED");
    }

    if (record.code_hash !== hashCode(req.body.code)) {
      await knex("email_codes").where({ id: record.id }).increment("attempts", 1);
      throw new AppError(400, "Incorrect verification code", "CODE_INVALID");
    }

    await knex("email_codes").where({ id: record.id }).del();
    await knex("users").where({ id: req.user.id }).update({
      email_verified_at: knex.fn.now(),
      updated_at: knex.fn.now(),
    });

    const user = await knex("users").where({ id: req.user.id }).first();
    res.json({ user: publicUser(user) });
  } catch (err) {
    next(err);
  }
});

/* ── POST /api/auth/resend-code ─────────────────────────────────────────── */
router.post("/resend-code", requireAuth, authLimiter, async (req, res, next) => {
  try {
    if (req.user.email_verified_at) return res.json({ ok: true });

    const recent = await knex("email_codes")
      .where({ email: req.user.email, purpose: "register" })
      .where("created_at", ">", new Date(Date.now() - 60 * 1000))
      .first();
    if (recent) throw new AppError(429, "Please wait a minute before requesting another code", "RATE_LIMITED");

    const { code, delivered } = await issueVerificationCode(req.user.email);
    res.json({
      ok: true,
      ...(config.devCodes && !delivered ? { devCode: code } : {}),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
