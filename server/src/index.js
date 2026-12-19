import { createApp } from "./app.js";
import { config } from "./config.js";
import { migrate } from "./db/migrate.js";
import knex from "./db/knex.js";
import { ensureUploadDirs } from "./utils/uploads.js";

async function main() {
  ensureUploadDirs();
  await migrate();

  const app = createApp();
  const server = app.listen(config.port, "0.0.0.0", () => {
    console.log("");
    console.log("  ┌──────────────────────────────────────────────┐");
    console.log("  │  Simaxa — real people, no fakes              │");
    console.log(`  │  http://localhost:${String(config.port).padEnd(27)}│`);
    console.log(`  │  env: ${config.env.padEnd(41)}│`);
    console.log(`  │  db:  ${config.dbClient.padEnd(41)}│`);
    console.log("  └──────────────────────────────────────────────┘");
    if (config.isProduction && !config.smtpUrl) {
      console.warn("  ⚠ SMTP_URL is not set: new accounts cannot receive verification codes.");
    }
    if (config.devCodes) {
      console.log("  ℹ Dev mode: verification codes are returned by the API (no SMTP configured).");
    }
    console.log("");
  });

  const shutdown = async (signal) => {
    console.log(`\n[server] ${signal} received, shutting down…`);
    server.close(async () => {
      await knex.destroy();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("[server] failed to start:", err);
  process.exit(1);
});
