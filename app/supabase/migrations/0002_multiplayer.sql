-- ============================================================
-- Dead Orbit Decay — Phase 5: live multiplayer.
--
-- The schema was campaign-shaped from day one (0001). This migration turns it
-- on: a join code + membership self-join, RLS broadened from owner-only to
-- "member of the campaign", and Realtime enabled on the shared tables. No
-- table reshaping — exactly the "wiring, not a rewrite" the model was built for.
-- ============================================================

-- ---- join code on campaigns ----
alter table public.campaigns
  add column if not exists join_code text unique default encode(gen_random_bytes(4), 'hex');

-- ---- membership test (SECURITY DEFINER avoids RLS recursion) ----
create or replace function public.is_campaign_member(cid uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.campaign_members m
    where m.campaign_id = cid and m.user_id = auth.uid()
  );
$$;

-- ---- join by code (SECURITY DEFINER: bypasses the campaign SELECT policy) ----
create or replace function public.join_campaign(code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare cid uuid;
begin
  select id into cid from public.campaigns where join_code = code;
  if cid is null then raise exception 'No campaign for that code'; end if;
  insert into public.campaign_members (campaign_id, user_id, role)
  values (cid, auth.uid(), 'player')
  on conflict (campaign_id, user_id) do nothing;
  return cid;
end;
$$;

-- ============================================================
-- Broaden RLS: campaigns + campaign-scoped shared state become member-visible
-- and member-writable. Characters stay owner-private.
-- ============================================================

-- campaigns: members can read; owner still manages.
drop policy if exists "own campaigns" on public.campaigns;
create policy "members read campaigns" on public.campaigns
  for select using (owner_id = auth.uid() or public.is_campaign_member(id));
create policy "owner writes campaigns" on public.campaigns
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- campaign_members: members read the roster; you may add/remove yourself; owner manages all.
drop policy if exists "owner manages members" on public.campaign_members;
create policy "members read roster" on public.campaign_members
  for select using (
    public.is_campaign_member(campaign_id)
    or exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid())
  );
create policy "self join" on public.campaign_members
  for insert with check (user_id = auth.uid());
create policy "self leave" on public.campaign_members
  for delete using (user_id = auth.uid());
create policy "owner manages members" on public.campaign_members
  for all using (exists (select 1 from public.campaigns c where c.id = campaign_id and c.owner_id = auth.uid()));

-- Shared, campaign-scoped state: any member may read and write.
do $$
declare t text;
begin
  foreach t in array array['map_state', 'pressure_state', 'tokens', 'roll_log'] loop
    execute format('drop policy if exists "owner %1$s" on public.%1$s;', t);
    execute format($f$create policy "members rw %1$s" on public.%1$s
      for all using (public.is_campaign_member(campaign_id))
      with check (public.is_campaign_member(campaign_id));$f$, t);
  end loop;
end $$;

-- ============================================================
-- Realtime: publish the shared tables so clients receive postgres_changes.
-- ============================================================
do $$
declare t text;
begin
  foreach t in array array['map_state', 'pressure_state', 'tokens', 'roll_log'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I;', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;
