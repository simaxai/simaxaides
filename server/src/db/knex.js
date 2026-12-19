import fs from "fs";
import path from "path";
import knexFactory from "knex";
import { config } from "../config.js";

const dbFile = path.isAbsolute(config.dbFile) ? config.dbFile : path.join(config.root, config.dbFile);

if (config.dbClient === "sqlite") {
  fs.mkdirSync(path.dirname(dbFile), { recursive: true });
}

const connection =
  config.dbClient === "pg"
    ? {
        connectionString: config.databaseUrl,
        ssl: config.databaseUrl.includes("sslmode=require") ? { rejectUnauthorized: false } : undefined,
      }
    : {
        filename: dbFile,
      };

const knex = knexFactory({
  client: config.dbClient,
  connection,
  pool: { min: 0, max: config.dbClient === "pg" ? 10 : 1 },
  useNullAsDefault: config.dbClient === "sqlite",
  ...(config.dbClient === "sqlite"
    ? { migrations: { directory: path.join(path.dirname(new URL(import.meta.url).pathname), "migrations") } }
    : {}),
});

export default knex;
