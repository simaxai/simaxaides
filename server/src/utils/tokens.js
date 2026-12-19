import crypto from "crypto";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { AppError } from "../middleware/error.js";

export function signAccessToken(user) {
  return jwt.sign(
    { sub: String(user.id), username: user.username, role: user.role },
    config.accessSecret,
    { expiresIn: config.accessTtl, issuer: "simaxa" }
  );
}

export function verifyAccessToken(token) {
  try {
    return jwt.verify(token, config.accessSecret, { issuer: "simaxa" });
  } catch {
    throw new AppError(401, "Session expired or invalid", "UNAUTHORIZED");
  }
}

export function newRefreshToken() {
  return crypto.randomBytes(48).toString("base64url");
}

/** Refresh tokens are stored only as SHA-256 hashes — a DB leak cannot be replayed. */
export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function newVerificationCode() {
  return String(crypto.randomInt(100000, 1000000));
}

export function hashCode(code) {
  return crypto.createHash("sha256").update(`simaxa:${code}`).digest("hex");
}

export function refreshExpiryDate() {
  const d = new Date();
  d.setDate(d.getDate() + config.refreshTtlDays);
  return d;
}
