import { config } from "../config.js";

/**
 * Same-origin enforcement for state-changing requests (CSRF hardening).
 * Allows requests with no Origin (curl, same-origin GETs in old clients),
 * requests whose Origin matches the Host they reached us on, and any origin
 * explicitly listed in ALLOWED_ORIGINS.
 */
export function originGuard(req, _res, next) {
  const method = req.method.toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return next();

  const origin = req.headers.origin;
  if (!origin) return next();

  try {
    const url = new URL(origin);
    const host = req.headers.host || "";
    if (url.host === host) return next();
    if (config.allowedOrigins.includes(url.origin)) return next();
  } catch {
    /* fall through */
  }
  const err = new Error("Cross-origin requests are not allowed");
  err.status = 403;
  err.expected = true;
  err.code = "ORIGIN_BLOCKED";
  next(err);
}
