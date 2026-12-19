import { config } from "../config.js";
import { AppError } from "../middleware/error.js";

/**
 * ─── Simaxa platform rules (enforced server-side) ───────────────────────────
 * The frontend mirrors these for UX; the server is the source of truth.
 */

/** Instagram-style handles: lowercase letters, numbers, periods, underscores. */
export const USERNAME_RE = /^[a-z0-9._]{3,30}$/;

/** Handles that only official/system accounts may ever use. */
export const RESERVED_USERNAMES = new Set([
  "admin", "administrator", "root", "system", "support", "help", "security",
  "official", "staff", "team", "moderator", "mod", "simaxa", "simax",
  "api", "www", "mail", "email", "billing", "legal", "privacy", "terms",
  "about", "explore", "search", "settings", "login", "logout", "register",
  "verify", "me", "you", "null", "undefined", "hostmaster", "postmaster",
]);

export const LIMITS = {
  displayName: 40,
  bio: 160,
  caption: 2200,
  comment: 500,
  reportDetails: 500,
  passwordMin: 10,
  passwordMax: 128,
  searchQuery: 50,
};

export const REPORT_REASONS = ["spam", "harassment", "hate", "violence", "nudity", "scam", "impersonation", "other"];

export function normalizeUsername(value) {
  return String(value || "").trim().toLowerCase();
}

export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

export function assertUsername(username) {
  if (!USERNAME_RE.test(username)) {
    throw new AppError(
      400,
      "Username must be 3–30 characters: lowercase letters, numbers, periods and underscores only",
      "INVALID_USERNAME"
    );
  }
  if (RESERVED_USERNAMES.has(username) || username.includes("..") || /^[._]/.test(username)) {
    throw new AppError(400, "That username is reserved", "RESERVED_USERNAME");
  }
}

/** Password policy: length + at least one letter and one number. */
export function assertPasswordStrength(password) {
  if (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax) {
    throw new AppError(400, `Password must be ${LIMITS.passwordMin}–${LIMITS.passwordMax} characters`, "WEAK_PASSWORD");
  }
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    throw new AppError(400, "Password must contain at least one letter and one number", "WEAK_PASSWORD");
  }
}

/** Configurable blocklist applied to every user-generated text field. */
export function assertNoBlockedTerms(text, field = "This field") {
  const value = String(text || "").toLowerCase();
  for (const term of config.blockedTerms) {
    if (term && value.includes(term)) {
      throw new AppError(400, `${field} contains a term that is not allowed on Simaxa`, "BLOCKED_TERM");
    }
  }
}

export function publicUser(user) {
  return {
    id: user.id,
    username: user.username,
    displayName: user.display_name,
    bio: user.bio || "",
    avatarUrl: user.avatar_url || null,
    verified: Boolean(user.email_verified_at),
    role: user.role,
    createdAt: user.created_at,
  };
}
