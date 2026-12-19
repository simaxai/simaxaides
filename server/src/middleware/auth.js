import knex from "../db/knex.js";
import { AppError } from "./error.js";
import { verifyAccessToken } from "../utils/tokens.js";

/** Parse `Authorization: Bearer <token>` and attach the live user row. */
async function loadUser(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;

  const payload = verifyAccessToken(token);
  const user = await knex("users").where({ id: Number(payload.sub) }).first();
  if (!user) throw new AppError(401, "Account no longer exists", "UNAUTHORIZED");

  if (user.suspended_until && new Date(user.suspended_until) > new Date()) {
    throw new AppError(403, "This account is suspended", "SUSPENDED");
  }
  return user;
}

export function requireAuth(req, _res, next) {
  loadUser(req)
    .then((user) => {
      if (!user) return next(new AppError(401, "Authentication required", "UNAUTHORIZED"));
      req.user = user;
      next();
    })
    .catch(next);
}

/**
 * Blocks write actions until the address is verified — the core of the
 * "no fake accounts" policy: an unverified address cannot produce content.
 */
export function requireVerified(req, _res, next) {
  if (!req.user.email_verified_at) {
    return next(
      new AppError(403, "Verify your email address before posting or interacting", "EMAIL_NOT_VERIFIED")
    );
  }
  next();
}
