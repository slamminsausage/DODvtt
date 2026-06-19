-- ============================================================
-- Dead Orbit Decay — shared map notes.
--
-- Free-text notes attached to a map entity (a location id or an intrigue-area
-- id) within a campaign, so the table can keep a running log of what happened
-- where. One row per (campaign, entity); last-write-wins, broadcast via
-- postgres_changes, member-readable/writable like the rest of the shared state.
-- ============================================================

create table if not exists public.map_notes (
  campaign_id uuid        not null references public.campaigns(id) on delete cascade,
  entity_id   text        not null,
  body        text        not null default '',
  updated_at  timestamptz not null default now(),
  primary key (campaign_id, entity_id)
);

alter table public.map_notes enable row level security;

create policy "campaign members can read map notes"
  on public.map_notes for select
  using (public.is_campaign_member(campaign_id));

create policy "campaign members can manage map notes"
  on public.map_notes for all
  using (public.is_campaign_member(campaign_id))
  with check (public.is_campaign_member(campaign_id));

do $$
begin
  begin
    alter publication supabase_realtime add table public.map_notes;
  exception when duplicate_object then null;
  end;
end $$;
