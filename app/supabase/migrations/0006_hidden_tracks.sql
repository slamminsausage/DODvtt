-- Hidden pressure tracks: seeded (built-in) tracks a GM has deleted from a
-- location within a campaign. Stored as tombstones keyed by the seeded track id
-- so every campaign member hides the same tracks. Restoring removes the row.

create table if not exists public.hidden_tracks (
  campaign_id uuid        not null references public.campaigns(id) on delete cascade,
  track_id    text        not null,
  created_at  timestamptz not null default now(),
  primary key (campaign_id, track_id)
);

alter table public.hidden_tracks enable row level security;

create policy "campaign members can read hidden tracks"
  on public.hidden_tracks for select
  using (is_campaign_member(campaign_id));

create policy "campaign members can manage hidden tracks"
  on public.hidden_tracks for all
  using (is_campaign_member(campaign_id));

alter publication supabase_realtime add table public.hidden_tracks;
