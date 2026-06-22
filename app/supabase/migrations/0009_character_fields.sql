-- ============================================================
-- Dead Orbit Decay — complete the characters round-trip.
--
-- The cloud `characters` table predated several sheet fields, so saving in
-- cloud mode silently dropped them. Add the missing columns (all additive,
-- with defaults) so a synced character is a full character — including the new
-- `conditions` status list (Exposed, Shocked, Prone, …). Existing rows take the
-- defaults; the client repository now reads and writes every column.
-- ============================================================

alter table public.characters
  add column if not exists secondary_role   text,
  add column if not exists settlement       text,
  add column if not exists wounds           int   not null default 0,
  add column if not exists conditions       jsonb not null default '[]'::jsonb,
  add column if not exists skill_points      jsonb not null default '{}'::jsonb,
  add column if not exists bubbles          jsonb not null default '{}'::jsonb,
  add column if not exists skill_point_pool  int   not null default 0,
  add column if not exists credits          int   not null default 0,
  add column if not exists scrap            int   not null default 0;
