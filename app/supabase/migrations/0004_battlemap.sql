-- ============================================================
-- Dead Orbit Decay — Phase 5.2: shared tactical battlemap.
--
-- The battlemap is shared GM state like the encounter: one row per campaign
-- holding grid settings + tokens (last-write-wins, broadcast via
-- postgres_changes). The map image is too large for a realtime row, so it
-- lives in a Storage bucket; the row only carries its public URL.
-- ============================================================

create table if not exists public.battlemap_state (
  campaign_id uuid primary key references public.campaigns (id) on delete cascade,
  image_url   text,
  image_w     int  not null default 1200,
  image_h     int  not null default 800,
  grid_size   int  not null default 64,
  show_grid   boolean not null default true,
  tokens      jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.battlemap_state enable row level security;

create policy "members rw battlemap_state" on public.battlemap_state
  for all using (public.is_campaign_member(campaign_id))
  with check (public.is_campaign_member(campaign_id));

do $$
begin
  begin
    alter publication supabase_realtime add table public.battlemap_state;
  exception when duplicate_object then null;
  end;
end $$;

-- ============================================================
-- Storage: a public-read bucket for uploaded map images. Objects are keyed by
-- campaign id (`<campaign_id>/<file>`), so write access is gated on membership
-- of the campaign in the first path segment.
-- ============================================================
insert into storage.buckets (id, name, public)
values ('battlemaps', 'battlemaps', true)
on conflict (id) do nothing;

create policy "battlemap read" on storage.objects
  for select using (bucket_id = 'battlemaps');

create policy "battlemap member insert" on storage.objects
  for insert with check (
    bucket_id = 'battlemaps'
    and public.is_campaign_member(((storage.foldername(name))[1])::uuid)
  );

create policy "battlemap member update" on storage.objects
  for update using (
    bucket_id = 'battlemaps'
    and public.is_campaign_member(((storage.foldername(name))[1])::uuid)
  );

create policy "battlemap member delete" on storage.objects
  for delete using (
    bucket_id = 'battlemaps'
    and public.is_campaign_member(((storage.foldername(name))[1])::uuid)
  );
