import "server-only";
import { Pool, type PoolClient, type QueryResultRow } from "pg";
import { MIGRATIONS } from "./migrations";

/**
 * Shared database layer for the private HQ (Card 1, and later cards such as Card 2 Networking).
 *
 * - One Postgres database (Neon Free plan, London, added through Vercel). Vercel sets DATABASE_URL.
 * - If DATABASE_URL is not set, dbConfigured() is false and callers fall back or show "not connected".
 * - Every query is parameterised: always pass values in `params`, never build SQL from user text.
 * - Migrations live in ./migrations.ts and run once, in order, the first time the database is used
 *   (guarded by an advisory lock, recorded in hq_schema_migrations). They only ever add things.
 *
 * Table naming: hq_*            shared HQ core (sessions, sign-in attempts, action log, migrations)
 *               hq_c1_*         Card 1 Bookings & Matching (bookings, notes, payments; later CV Bank, matches)
 *               hq_c2_*         reserved for Card 2 Networking (map pins, content ideas, videographers, teams)
 */

const g = globalThis as unknown as { __hqPool?: Pool; __hqSchema?: Promise<void> | null };

export function dbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

function pool(): Pool {
  if (!g.__hqPool) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("Database not configured");
    const local = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(url);
    g.__hqPool = new Pool({
      connectionString: url,
      max: 3,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
      // Neon needs TLS. A local development database does not.
      ssl: local ? undefined : { rejectUnauthorized: true },
    });
    // A dropped idle connection must not crash the function.
    g.__hqPool.on("error", () => {});
  }
  return g.__hqPool;
}

async function migrate(): Promise<void> {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    await client.query("SELECT pg_advisory_xact_lock(724011)");
    await client.query(
      "CREATE TABLE IF NOT EXISTS hq_schema_migrations (id text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())",
    );
    const done = new Set((await client.query<{ id: string }>("SELECT id FROM hq_schema_migrations")).rows.map((r) => r.id));
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      if (m.holdUnlessEnv && process.env[m.holdUnlessEnv] !== "1") continue; // held until Matthew has approved it
      await client.query(m.sql);
      await client.query("INSERT INTO hq_schema_migrations (id) VALUES ($1)", [m.id]);
    }
    await client.query("COMMIT");
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** Runs pending migrations once per server instance. A failure is retried on the next call. */
export async function ensureSchema(): Promise<void> {
  if (!g.__hqSchema) {
    g.__hqSchema = migrate().catch((e) => {
      g.__hqSchema = null;
      throw e;
    });
  }
  return g.__hqSchema;
}

/** Parameterised query. Throws if the database is not configured or not reachable. */
export async function query<T extends QueryResultRow = QueryResultRow>(text: string, params: unknown[] = []): Promise<T[]> {
  await ensureSchema();
  const res = await pool().query<T>(text, params);
  return res.rows;
}

/** Several statements in one transaction. */
export async function transaction<T>(fn: (c: PoolClient) => Promise<T>): Promise<T> {
  await ensureSchema();
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const out = await fn(client);
    await client.query("COMMIT");
    return out;
  } catch (e) {
    await client.query("ROLLBACK").catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** Gives up after `ms` so a sleeping or broken database can never hold up a visitor. */
export function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("Database timeout")), ms);
    p.then(
      (v) => (clearTimeout(t), resolve(v)),
      (e) => (clearTimeout(t), reject(e)),
    );
  });
}
