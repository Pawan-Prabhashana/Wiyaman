-- Run this once against your Neon database (SQL Editor in the Neon console,
-- or psql "$DATABASE_URL" -f db/schema.sql).

create table if not exists participants (
  code          text primary key,            -- 6-digit code, also the participant id
  business_name text not null,
  category      text not null,               -- food | clothing | crafts | beauty | other
  arm           text not null default 'A',   -- A = guided tool, B = general-purpose (assigned by researcher)
  language      text not null default 'si',
  created_at    timestamptz not null default now()
);

create table if not exists generations (
  id          uuid primary key default gen_random_uuid(),
  code        text not null references participants(code),
  type        text not null,                 -- post | fix
  input       jsonb not null,                -- the form fields the seller entered
  caption     text,
  description text,
  tone        text,                          -- default | shorter | friendlier
  parent_id   uuid,                          -- set when this is a regenerate of an earlier one
  copied      boolean not null default false,
  created_at  timestamptz not null default now()
);

create table if not exists events (
  id         bigserial primary key,
  code       text not null,
  event      text not null,                  -- login | copy_caption | copy_description | download_poster
  meta       jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_generations_code on generations(code);
create index if not exists idx_events_code on events(code);
