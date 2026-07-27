-- 0010_party_characters.sql
-- Party roster: let campaign members read one another's characters that are
-- linked to a shared campaign, so every player can see the whole party's
-- Gunslingers. Owners keep full read/write on their own characters via the
-- existing "own characters" policy (RLS policies are OR'd, so a member SELECT
-- succeeds under whichever policy allows it).
--
-- Uses the SECURITY DEFINER public.is_campaign_member() helper from 0002 to test
-- membership without RLS recursion on campaign_members.

drop policy if exists "members read party characters" on public.characters;
create policy "members read party characters" on public.characters
  for select using (
    campaign_id is not null and public.is_campaign_member(campaign_id)
  );
