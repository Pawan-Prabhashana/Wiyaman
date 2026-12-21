import type { NeonQueryFunction } from "@neondatabase/serverless";

// Self-initializing schema. The first database call creates the tables if they
// are not there, so a fresh Neon database (or a new deploy) just works with no
// manual SQL step. Cached per instance; create-if-not-exists is idempotent and
// safe across concurrent cold starts.
let ready: Promise<void> | null = null;

export function ensureSchema(sql: NeonQueryFunction<false, false>): Promise<void> {
  if (!ready) {
    ready = migrate(sql).catch((e) => {
      ready = null; // let the next request retry if migration failed
      throw e;
    });
  }
  return ready;
}

async function migrate(sql: NeonQueryFunction<false, false>) {
  await sql`create table if not exists participants (
    code text primary key,
    business_name text not null,
    category text not null,
    arm text not null default 'A',
    language text not null default 'si',
    created_at timestamptz not null default now()
  )`;
  await sql`create table if not exists generations (
    id uuid primary key default gen_random_uuid(),
    code text not null,
    type text not null,
    input jsonb not null,
    caption text,
    description text,
    tone text,
    parent_id uuid,
    copied boolean not null default false,
    created_at timestamptz not null default now()
  )`;
  await sql`create table if not exists events (
    id bigserial primary key,
    code text not null,
    event text not null,
    meta jsonb,
    created_at timestamptz not null default now()
  )`;
  await sql`create index if not exists idx_generations_code on generations(code)`;
  await sql`create index if not exists idx_events_code on events(code)`;
}
