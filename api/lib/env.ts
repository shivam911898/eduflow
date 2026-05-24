import "dotenv/config";

/**
 * Returns a required env var. Throws in production if missing, returns "" in dev.
 * Use ONLY for variables that are genuinely required to run (e.g. DATABASE_URL).
 */
function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

/** Returns an optional env var, never throws. */
function optional(name: string, fallback = ""): string {
  return process.env[name] ?? fallback;
}

// Kimi platform OAuth + AI are OPTIONAL features. They are only used when fully
// configured. The app runs standalone with built-in local email/password auth
// and a built-in AI-chat fallback when these are absent.
const appId = optional("APP_ID");
const appSecret = optional("APP_SECRET");
const kimiAuthUrl = optional("KIMI_AUTH_URL");
const kimiOpenUrl = optional("KIMI_OPEN_URL");

export const env = {
  appId,
  // Secret used to sign the local-auth fallback session JWTs too, so it must
  // always have a value. Falls back to LOCAL_AUTH_SECRET, then a dev default.
  appSecret: appSecret || optional("LOCAL_AUTH_SECRET", "eduflow-local-secret-key-2026"),
  isProduction: process.env.NODE_ENV === "production",
  databaseUrl: required("DATABASE_URL"),
  kimiAuthUrl,
  kimiOpenUrl,
  ownerUnionId: optional("OWNER_UNION_ID"),

  // Drizzle driver mode. Use "default" for a normal MySQL server (the standalone
  // default). Set DB_MODE=planetscale only when pointing at PlanetScale / TiDB
  // serverless (which does not support nested transactions / FK semantics).
  dbMode: (optional("DB_MODE", "default") === "planetscale" ? "planetscale" : "default") as
    | "default"
    | "planetscale",

  // Whether the Kimi OAuth login flow is configured. When false, the OAuth
  // callback and remote token verification are disabled and the app relies on
  // local auth only.
  oauthEnabled: Boolean(appId && appSecret && kimiAuthUrl),

  // Whether the Kimi-hosted AI chat completion endpoint is configured. When
  // false, the AI assistant uses built-in canned responses.
  aiEnabled: Boolean(kimiOpenUrl && appId && appSecret),

  // Bootstrap behaviour for zero-config deploys. Default ON so a fresh database
  // is migrated + seeded automatically on first boot.
  autoMigrate: optional("AUTO_MIGRATE", "true") !== "false",
  autoSeed: optional("AUTO_SEED", "true") !== "false",
};
