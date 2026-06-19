-- ============================================================
-- Dead Orbit Decay — RLS hardening for custom_tracks / hidden_tracks.
--
-- The "manage" policies in 0005/0006 were FOR ALL with only a USING clause.
-- Postgres reuses USING as the WITH CHECK when the latter is omitted, so writes
-- were already constrained to is_campaign_member(campaign_id) — but the rest of
-- the schema (0002/0004) states the WITH CHECK explicitly. Make these match so
-- the insert/update guard is unambiguous and survives any future Postgres
-- semantics change.
-- ============================================================

drop policy if exists "campaign members can manage custom tracks" on public.custom_tracks;
create policy "campaign members can manage custom tracks"
  on public.custom_tracks for all
  using (public.is_campaign_member(campaign_id))
  with check (public.is_campaign_member(campaign_id));

drop policy if exists "campaign members can manage hidden tracks" on public.hidden_tracks;
create policy "campaign members can manage hidden tracks"
  on public.hidden_tracks for all
  using (public.is_campaign_member(campaign_id))
  with check (public.is_campaign_member(campaign_id));
