-- Custom pressure tracks: GM-created tracks attached to a location within a
-- campaign. Fills are tracked in the existing pressure_state table (same flow
-- as built-in tracks). This table only holds the track definition metadata.

create table if not exists public.custom_tracks (
  id          text        not null,
  campaign_id uuid        not null references public.campaigns(id) on delete cascade,
  location_id text        not null,
  name        text        not null,
  total       int         not null default 8 check (total in (4, 6, 8, 10)),
  caption     text,
  created_at  timestamptz not null default now(),
  primary key (id, campaign_id)
);

alter table public.custom_tracks enable row level security;

create policy "campaign members can read custom tracks"
  on public.custom_tracks for select
  using (is_campaign_member(campaign_id));

create policy "campaign members can manage custom tracks"
  on public.custom_tracks for all
  using (is_campaign_member(campaign_id));

alter publication supabase_realtime add table public.custom_tracks;
