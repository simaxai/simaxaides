import "dotenv/config";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..", "..");

function bool(v, fallback = false) {
  if (v === undefined || v === "") return fallback;
  return ["1", "true", "yes"].includes(String(v).toLowerCase());
}

function list(v) {
  return String(v || "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

const env = process.env.NODE_ENV || "development";
const isProduction = env === "production";

function requiredSecret(name, fallback) {
  const value = process.env[name];
  if (value && value.length >= 32) return value;
  if (isProduction) {
    throw new Error(
      `${name} must be set to a random string of at least 32 characters in production. ` +
        `Generate one with: openssl rand -hex 32`
    );
  }
  return fallback;
}

export const config = {
  env,
  isProduction,
  root,
  port: Number(process.env.PORT || 3001),

  // Secrets — never committed; dev fallbacks are explicitly non-production.
  accessSecret: requiredSecret("ACCESS_TOKEN_SECRET", "dev-access-secret-do-not-use-in-production"),
  refreshSecret: requiredSecret("REFRESH_TOKEN_SECRET", "dev-refresh-secret-do-not-use-in-production"),
  accessTtl: "15m",
  refreshTtlDays: 30,

  // Database
  dbClient: process.env.DB_CLIENT || "sqlite",
  dbFile: process.env.DB_FILE || "data/simaxa.db",
  databaseUrl: process.env.DATABASE_URL || "",

  // Origins allowed to call the API with credentials (comma separated).
  allowedOrigins: list(process.env.ALLOWED_ORIGINS),

  // Accounts listed here receive the moderator role on registration.
  adminEmails: list(process.env.ADMIN_EMAILS),

  // Email delivery. When unset, verification codes are surfaced in the API
  // response during development only.
  smtpUrl: process.env.SMTP_URL || "",
  smtpFrom: process.env.SMTP_FROM || "Simaxa <no-reply@simaxa.local>",
  // Codes may only bypass email delivery outside production.
  devCodes: !isProduction && !process.env.SMTP_URL,

  // Content rules
  blockedTerms: list(process.env.BLOCKED_TERMS),

  // Uploads
  maxUploadBytes: Number(process.env.MAX_UPLOAD_MB || 5) * 1024 * 1024,
  uploadsDir: path.join(root, "server", "uploads"),
  distDir: path.join(root, "dist"),
};

export default config;
