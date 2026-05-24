import path from "path";
import fs from "fs";
import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { getDb } from "../queries/connection";
import { env } from "./env";
import { runSeed } from "@db/seed-data";

/**
 * Resolves the migrations folder. Override with MIGRATIONS_DIR if your runtime
 * layout differs. Defaults to <cwd>/db/migrations.
 */
function migrationsDir(): string {
  return process.env.MIGRATIONS_DIR || path.resolve(process.cwd(), "db", "migrations");
}

/**
 * Waits for the database to accept connections. Useful when the app and the
 * database start together (Docker Compose, etc.) and the DB may not be ready
 * yet. Retries `attempts` times, `delayMs` apart.
 */
async function waitForDb(attempts = 30, delayMs = 2000): Promise<void> {
  const db = getDb();
  for (let i = 1; i <= attempts; i++) {
    try {
      await db.execute(sql`select 1`);
      return;
    } catch (err) {
      if (i === attempts) throw err;
      console.log(`[bootstrap] Waiting for database... (${i}/${attempts})`);
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
}

/**
 * Prepares the database for serving: applies pending migrations (creating all
 * tables on a fresh DB) and seeds demo data when the DB is empty.
 *
 * Controlled by AUTO_MIGRATE / AUTO_SEED env flags (both default on). Failures
 * are logged but do not crash the process, so a transient DB hiccup on startup
 * doesn't take the server down permanently — the platform can restart it.
 */
export async function bootstrapDatabase(): Promise<void> {
  const db = getDb();

  // Tolerate the database not being ready yet (common when started together).
  await waitForDb();

  if (env.autoMigrate) {
    const dir = migrationsDir();
    if (fs.existsSync(dir)) {
      try {
        console.log(`[bootstrap] Applying migrations from ${dir} ...`);
        await migrate(db, { migrationsFolder: dir });
        console.log("[bootstrap] Migrations applied.");
      } catch (err) {
        console.error("[bootstrap] Migration failed:", (err as Error).message);
        throw err;
      }
    } else {
      console.warn(`[bootstrap] Migrations folder not found at ${dir}; skipping migrate.`);
    }
  }

  if (env.autoSeed) {
    try {
      const result = await runSeed(db);
      console.log(`[bootstrap] ${result}`);
    } catch (err) {
      console.error("[bootstrap] Seed failed:", (err as Error).message);
    }
  }
}
