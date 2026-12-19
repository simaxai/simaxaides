/**
 * Initial Simaxa schema.
 *
 * Design notes:
 *  - `users.email` / `users.username` are unique and stored lowercase: this is
 *    the foundation of the "no fake accounts" rule — exactly one account per
 *    person per identity, and identities are human-readable and reserved-name
 *    protected (enforced in code).
 *  - Refresh tokens live server-side (hashed) so sessions can be revoked.
 *  - `hidden_at` is the moderation kill-switch: hidden content disappears from
 *    every feed immediately.
 */
export async function up(knex) {
  await knex.schema.createTable("users", (t) => {
    t.increments("id").primary();
    t.string("username", 30).notNullable().unique();
    t.string("email", 254).notNullable().unique();
    t.string("password_hash", 100).notNullable();
    t.string("display_name", 40).notNullable();
    t.text("bio").nullable();
    t.string("avatar_url", 512).nullable();
    t.timestamp("email_verified_at", { useTz: true }).nullable();
    t.string("role", 10).notNullable().defaultTo("user"); // user | admin
    t.timestamp("suspended_until", { useTz: true }).nullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.index(["created_at"]);
  });

  await knex.schema.createTable("sessions", (t) => {
    t.increments("id").primary();
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("refresh_token_hash", 64).notNullable().unique();
    t.string("user_agent", 256).nullable();
    t.string("ip", 45).nullable();
    t.timestamp("expires_at", { useTz: true }).notNullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.timestamp("last_used_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.timestamp("revoked_at", { useTz: true }).nullable();
    t.index(["user_id"]);
  });

  await knex.schema.createTable("email_codes", (t) => {
    t.increments("id").primary();
    t.string("email", 254).notNullable();
    t.string("code_hash", 64).notNullable();
    t.string("purpose", 20).notNullable().defaultTo("register");
    t.integer("attempts").notNullable().defaultTo(0);
    t.timestamp("expires_at", { useTz: true }).notNullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.index(["email", "purpose"]);
  });

  await knex.schema.createTable("posts", (t) => {
    t.increments("id").primary();
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("image_url", 512).notNullable();
    t.string("image_path", 128).nullable();
    t.text("caption").nullable();
    t.timestamp("hidden_at", { useTz: true }).nullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.index(["user_id", "created_at"]);
    t.index(["created_at"]);
  });

  await knex.schema.createTable("likes", (t) => {
    t.integer("post_id").notNullable().references("id").inTable("posts").onDelete("CASCADE");
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.primary(["post_id", "user_id"]);
    t.index(["user_id"]);
  });

  await knex.schema.createTable("comments", (t) => {
    t.increments("id").primary();
    t.integer("post_id").notNullable().references("id").inTable("posts").onDelete("CASCADE");
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("body", 500).notNullable();
    t.timestamp("hidden_at", { useTz: true }).nullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.index(["post_id", "created_at"]);
  });

  await knex.schema.createTable("follows", (t) => {
    t.integer("follower_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.integer("following_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.primary(["follower_id", "following_id"]);
    t.index(["following_id"]);
  });

  await knex.schema.createTable("notifications", (t) => {
    t.increments("id").primary();
    t.integer("user_id").notNullable().references("id").inTable("users").onDelete("CASCADE"); // recipient
    t.integer("actor_id").nullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("type", 20).notNullable(); // like | comment | follow
    t.integer("target_id").nullable();
    t.timestamp("read_at", { useTz: true }).nullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.index(["user_id", "created_at"]);
  });

  await knex.schema.createTable("reports", (t) => {
    t.increments("id").primary();
    t.integer("reporter_id").notNullable().references("id").inTable("users").onDelete("CASCADE");
    t.string("target_type", 10).notNullable(); // post | comment | user
    t.integer("target_id").notNullable();
    t.string("reason", 30).notNullable();
    t.string("details", 500).nullable();
    t.string("status", 10).notNullable().defaultTo("open"); // open | resolved | dismissed
    t.timestamp("resolved_at", { useTz: true }).nullable();
    t.timestamp("created_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());
    t.index(["status", "created_at"]);
  });
}

export async function down(knex) {
  for (const table of [
    "reports",
    "notifications",
    "follows",
    "comments",
    "likes",
    "posts",
    "email_codes",
    "sessions",
    "users",
  ]) {
    await knex.schema.dropTableIfExists(table);
  }
}
