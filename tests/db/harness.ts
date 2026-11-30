/**
 * Runs the real Supabase migrations on PGlite (Postgres compiled to WASM) with
 * small stubs for what Supabase normally provides (auth schema, roles).
 * Lets us test RLS and all server-side game logic without a cloud project.
 */
import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";

const MIGRATIONS_DIR = new URL("../../supabase/migrations/", import.meta.url);

const STUBS = `
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
create schema auth;
create table auth.users (
  id uuid primary key,
  email text,
  raw_user_meta_data jsonb default '{}'::jsonb
);
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
create publication supabase_realtime;
`;

export type Row = Record<string, unknown>;

function migrationFiles() {
  return readdirSync(MIGRATIONS_DIR)
    .filter((f) => f.endsWith(".sql"))
    .sort();
}

export class TestDb {
  db = new PGlite();
  private n = 0;

  async setup() {
    await this.db.exec(STUBS);
    for (const file of migrationFiles()) {
      const sql = readFileSync(new URL(file, MIGRATIONS_DIR), "utf8");
      try {
        await this.db.exec(sql);
      } catch (e) {
        throw new Error(`Migration ${file} failed: ${(e as Error).message}`);
      }
    }
    return this;
  }

  /** Re-runs every migration; they must be idempotent. */
  async rerunMigrations() {
    for (const file of migrationFiles()) {
      await this.db.exec(readFileSync(new URL(file, MIGRATIONS_DIR), "utf8"));
    }
  }

  /** Creates an auth user (fires the signup trigger) and returns its id. */
  async createUser(username?: string): Promise<string> {
    this.n += 1;
    const id = `00000000-0000-4000-8000-${String(this.n).padStart(12, "0")}`;
    await this.su(`insert into auth.users (id, email, raw_user_meta_data) values ($1, $2, $3)`, [
      id,
      `player${this.n}@test.local`,
      JSON.stringify(username ? { username } : {}),
    ]);
    return id;
  }

  /** Runs SQL as the database owner (like the Supabase dashboard). */
  async su<T extends Row = Row>(sql: string, params?: unknown[]) {
    await this.db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false);`);
    return (await this.db.query<T>(sql, params)).rows;
  }

  /** Runs SQL as a signed-in player (role authenticated + JWT sub). */
  async as<T extends Row = Row>(uid: string, sql: string, params?: unknown[]) {
    await this.db.exec(
      `reset role; select set_config('request.jwt.claim.sub', '${uid}', false); set role authenticated;`,
    );
    try {
      return (await this.db.query<T>(sql, params)).rows;
    } finally {
      await this.db.exec(`reset role;`);
    }
  }

  /** Runs SQL as an anonymous visitor. */
  async anon<T extends Row = Row>(sql: string, params?: unknown[]) {
    await this.db.exec(`reset role; select set_config('request.jwt.claim.sub', '', false); set role anon;`);
    try {
      return (await this.db.query<T>(sql, params)).rows;
    } finally {
      await this.db.exec(`reset role;`);
    }
  }

  /** Calls an RPC as a player and returns its single value. */
  async rpc<T = unknown>(uid: string, fn: string, args: unknown[] = []): Promise<T> {
    const placeholders = args.map((_, i) => `$${i + 1}`).join(", ");
    const rows = await this.as<{ r: T }>(uid, `select public.${fn}(${placeholders}) as r`, args);
    return rows[0].r;
  }

  /** Expects an RPC to fail; returns the error message. */
  async rpcError(uid: string, fn: string, args: unknown[] = []): Promise<string> {
    try {
      await this.rpc(uid, fn, args);
    } catch (e) {
      return (e as Error).message;
    }
    throw new Error(`Expected ${fn} to fail`);
  }

  async wallet(uid: string) {
    const rows = await this.su<{ coins: string; gems: number; essence: number }>(
      `select coins, gems, essence from public.wallets where user_id = $1`,
      [uid],
    );
    return { coins: Number(rows[0].coins), gems: rows[0].gems, essence: rows[0].essence };
  }
}

export async function fails(fn: () => Promise<unknown>) {
  try {
    await fn();
    return false;
  } catch {
    return true;
  }
}
