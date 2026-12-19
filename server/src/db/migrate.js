import knex from "./knex.js";

export async function migrate() {
  const [, applied] = await knex.migrate.latest();
  if (applied.length) console.log(`[db] applied ${applied.length} migration(s): ${applied.join(", ")}`);
  else console.log("[db] schema up to date");
}

// Allow running standalone: `npm run migrate`
if (process.argv[1] && process.argv[1].endsWith("migrate.js")) {
  migrate()
    .then(() => knex.destroy())
    .catch((err) => {
      console.error("[db] migration failed:", err);
      process.exit(1);
    });
}
