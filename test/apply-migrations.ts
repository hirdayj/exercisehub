import { applyD1Migrations } from "cloudflare:test";
import { env } from "cloudflare:workers";

// Build the local test database from the same migration files production uses.
await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);
