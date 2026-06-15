-- ============================================================
-- Dead Orbit Decay — initial schema.
--
-- Single-user today, multiplayer-SHAPED from day one: all shared mutable state
-- is campaign-scoped and version-stamped, and the membership / token tables
-- exist now (unused until the live-VTT phase). Going multiplayer becomes a
-- wiring task — broaden RLS from owner to member and subscribe to Realtime —
-- not a schema rewrite.
-- ============================================================

-- ---- profiles (1:1 with auth.users) ----
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  prefs       jsonb not null default '{}'::jsonb,
  created_at  timestamptz not null default now()
);

-- ---- campaigns ----
create table if not exists public.campaigns (
  id         uuid primary key default gen_random_uuid(),
  owner_id   uuid not null references auth.users (id) on delete cascade,
  name       text not null,
  settings   jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- ---- campaign_members (created now; powers multiplayer later) ----
create table if not exists public.campaign_members (
  campaign_id  uuid not null references public.campaigns (id) on delete cascade,
  user_id      uuid not null references auth.users (id) on delete cascade,
  role         text not null default 'player' check (role in ('gm', 'player')),
  character_id uuid,
  primary key (campaign_id, user_id)
);

-- ---- characters ----
create table if not exists public.characters (
  id              uuid primary key default gen_random_uuid(),
  owner_id        uuid not null references auth.users (id) on delete cascade,
  campaign_id     uuid references public.campaigns (id) on delete set null,
  name             text not null,
  tagline          text,
  lineage_id       text,
  role             text,
  characteristics  jsonb not null default '{}'::jsonb,
  grit             int  not null default 0,
  movement         int  not null default 6,
  skills           jsonb not null default '[]'::jsonb,
  additional_skills jsonb not null default '[]'::jsonb,
  gear             jsonb not null default '[]'::jsonb,
  perks            jsonb not null default '[]'::jsonb,
  notes            text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

-- ---- shared, campaign-scoped, version-stamped state ----
create table if not exists public.map_state (
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  location_id text not null,
  heat        int  not null default 0,
  version     int  not null default 1,
  updated_at  timestamptz not null default now(),
  primary key (campaign_id, location_id)
);

create table if not exists public.pressure_state (
  campaign_id uuid not null references public.campaigns (id) on delete cascade,
  track_id    text not null,
  filled      int  not null default 0,
  version     int  not null default 1,
  updated_at  timestamptz not null default now(),
  primary key (campaign_id, track_id)
);

-- ---- tokens (future movable VTT pieces) ----
create table if not exists public.tokens (
  id           uuid primary key default gen_random_uuid(),
  campaign_id  uuid not null references public.campaigns (id) on delete cascade,
  location_id  text,
  character_id uuid references public.characters (id) on delete set null,
  label        text,
  x            real not null default 0,
  y            real not null default 0,
  updated_at   timestamptz not null default now()
);

-- ---- roll_log (Golden Loop history / shared dice feed) ----
create table if not exists public.roll_log (
  id          uuid primary key default gen_random_uuid(),
  campaign_id uuid references public.campaigns (id) on delete cascade,
  actor_id    uuid references auth.users (id) on delete set null,
  intent      text,
  pool        jsonb not null default '{}'::jsonb,
  results     int[] not null default '{}',
  successes   int  not null default 0,
  net_band    int  not null default 0,
  created_at  timestamptz not null default now()
);

-- ============================================================
-- Row-Level Security. Phase 0: owner-scoped. The VTT phase broadens the
-- campaign-scoped tables to "is a member of the campaign".
-- ============================================================
alter table public.profiles         enable row level security;
alter table public.campaigns        enable row level security;
alter table public.campaign_members enable row level security;
alter table public.characters       enable row level security;
alter table public.map_state        enable row level security;
alter table public.pressure_state   enable row level security;
alter table public.tokens           enable row level security;
alter table public.roll_log         enable row level security;

create policy "own profile" on public.profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

create policy "own campaigns" on public.campaigns
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

create policy "own characters" on public.characters
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- Membership rows are readable/writable by the campaign owner (expands later).
create policy "owner manages members" on public.campaign_members
  for all using (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  );

-- Campaign-scoped shared state: owner-only for now.
create policy "owner map_state" on public.map_state
  for all using (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  );

create policy "owner pressure_state" on public.pressure_state
  for all using (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  );

create policy "owner tokens" on public.tokens
  for all using (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  );

create policy "owner roll_log" on public.roll_log
  for all using (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  ) with check (
    exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  );
