-- ============================================================
-- Dead Orbit Decay — Phase 5.1: shared encounter tracker.
--
-- The initiative order / Grit / Wounds tracker was the last GM surface that
-- stayed local-only. The encounter is shared GM state (one whiteboard per
-- table), so it lives as a single jsonb row per campaign: last-write-wins,
-- broadcast via postgres_changes, member-readable/writable like the rest of
-- the campaign-scoped tables. Wiring, not a reshape.
-- ============================================================

create table if not exists public.combat_state (
  campaign_id uuid primary key references public.campaigns (id) on delete cascade,
  encounter   jsonb not null default '{"combatants":[],"round":1}'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.combat_state enable row level security;

create policy "members rw combat_state" on public.combat_state
  for all using (public.is_campaign_member(campaign_id))
  with check (public.is_campaign_member(campaign_id));

-- Realtime: publish so clients receive postgres_changes for the encounter.
do $$
begin
  begin
    alter publication supabase_realtime add table public.combat_state;
  exception when duplicate_object then null;
  end;
end $$;
