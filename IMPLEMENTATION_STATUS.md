# Implementation Status

How the Core Rulebook maps onto the app, what is implemented, and what is not.
Keep this current: it is the fastest way to answer "does the VTT do X yet?"

- **Rules source of truth:** `VTT_REFERENCE.md` (distilled from the Core
  Rulebook). Verified against **v1.1 Final Master** on 2026-08-14.
- **Narrative source:** `lore.md`.
- **Never** hand-edit rules values in `app/src` without updating
  `VTT_REFERENCE.md` in the same change, or the two drift apart. (They did:
  see "Drift found in the v1.1 review" below.)

---

## Chapter to module map

| Rulebook chapter | App module(s) | Status |
|---|---|---|
| 2. Resolution | `game/dice.ts` | **Done.** Die scoring, pools, outcome bands, `criticalRank`. |
| 2. Debt Tokens | `game/debt.ts`, `stores/tableStore.ts`, GM `PosseLedger` | **Done.** Both 5-cap pools with the full spend menus. |
| 3. Characters | `content/data/skills.ts`, `roles.ts`, `lineages.ts`, `game/pointbuy.ts`, `characteristics.ts` | **Done.** 36 skills + adjacency, 72-point buy, derived values. |
| 4. Bubble System | `game/progression.ts`, `game/loadout.ts` | **Mostly done.** Bands, slot tiers, allocation limits, Skill Point and career awards, `roleStates`. Not wired into an end-of-session flow (see gaps). |
| 5. Signature Loadout | `content/data/perks.ts`, sheet Loadout tab | **Done.** All six Roles, both lines, mutations, bubble-gated slots. |
| 6. Conflict and Harm | `game/combat.ts`, `gm-map/CombatTracker.tsx` | **Done.** Critical damage, armor, Grit/Wound ladder, Shock, Reactions. |
| 7. Heat, Pressure, Consequence | `game/heat.ts`, `pressure.ts`, `region.ts`, `stores/regionStore.ts` | **Mostly done.** Both axes across both scopes, propagation, rules-correct cooling, mitigation, band crossings. Pressure tracks correct. Remaining: auto-advancing Pressure on a band crossing, and Evidence/Identity states. |
| 8. Gear and Commerce | `content/data/gear.ts`, `game/gear.ts` | **Done.** 85 items with rulebook prices, fire modes, ammo, armor durability, conditions. |
| 9. Mounts, Vehicles, Pursuit | `content/data/vehicles.ts`, `game/pursuit.ts`, `PursuitTracker.tsx` | **Done.** |
| 10. Travelling the Dry | `game/travel.ts`, `TravelTracker.tsx` | **Done.** Route types, legs, D66 challenges. |
| 12. Opposition and NPCs | `content/data/npcs.ts` | **Done.** 18 profiles, tier removal thresholds. |
| 13. Settlements, Factions | `game/campaign.ts`, `CampaignTracker.tsx` | **Done.** |
| Atlas of the Dry | `content/data/regions.ts`, `MapDisc.tsx` | **Done.** 42 locations, 11 routes, painted map. |

---

## Drift found in the v1.1 review (2026-08-14)

`VTT_REFERENCE.md` was accurate; **the app had drifted from it.** Fixed in
commit `a80fa60`:

1. **Role Proficient Skills were wrong for five of six Roles** in
   `content/data/roles.ts` while the reference doc had them right. This
   affected every new character's starting proficiencies.
2. **Critical Ranks.** The sheet called +3 a "strong success" and reserved
   "critical" for +6. In the book +3 *is* Critical Rank 1.
3. **Shock / Dropped conditions.** The sheet carried a lasting "Shocked"
   toggle (v1.1 says a Shock result is immediate) and described Dropped as
   "Shock fail by 3+", which is not a rule in the book.
4. **`milestoneCount`** granted something every 5 *total* bubbles across
   roles. No such rule exists; Skill Points are per-bubble with a bonus on
   per-Role multiples of five.

**Lesson:** the reference doc leads, the app follows. When they disagree,
check the book, then fix the app.

---

## Known gaps (not yet implemented)

Ordered roughly by value.

### Progression
- **End-of-session advancement flow.** `progression.ts` now has the rules
  (`bubblesAllowedThisSession`, `skillPointsForBubble`, `careerPointsGained`,
  `roleStates`) but nothing walks a table through the six-step procedure or
  enforces the caps in the UI. The sheet still lets bubbles be added freely.
- **Pattern Heat from advancement.** Established double-placement (+1),
  Vector growth (+1), Symbol expression (+2) are documented on the bands but
  never generate Heat automatically.
- **Career Characteristic Points** are computed but not banked on the sheet.

### Resolution
- **Assist Tests.** Up to two helpers, opposed separately; results map to
  -2d6 / -1d6 / +1d6 (with cost) / +1d6 / +2d6, capped at +/-2d6 total. Not
  implemented anywhere.
- **System opposition classes.** Simple 1d6 / Managed 2d6 / Regulated 3d6 /
  Critical 4d6+. The sheet's Opposition stepper is a bare number; presets
  would make it faster and teach the scale.
- **Advantage / disadvantage** exist in `doRoll` for untrained skills only.
  The general rule (sources cancel one-for-one, never stack past one extra
  roll) is not modeled.

### Heat
Done in `4969b18` and `779a9a8`: both axes across both scopes, propagation,
the cooling rules (Action only, floor of 5, never at Critical/Intervention,
Pattern never), mitigation, and the Pressure advance owed when a region
rises into a new band (fired once per band, tracked in `bandsFired`).
Still open:

- **Evidence and Identity states.** Trace / ordinary link / secured, and
  Unattributed / Suspected / Confirmed, are not modeled at all.
- **Heat reduction menu.** The named abilities (Clean Exit, Wrong Address,
  Ledger Gap, Fence) have defined interactions with the reduction order;
  `mitigateAction` covers the generic case only.
- **Cloud sync** carries only the legacy per-location scalar. The Pattern
  and regional records are local-only until `RegionRemote` is extended.

### Cross-cutting
- **Shared event log.** Done in `3671a4d`. `stores/eventLog.ts` holds the
  non-dice events; `gm-map/SessionLog.tsx` merges it with the roll log by
  time behind the GM console's Log tab. Producers wired: the combat
  exchange (damage, Wound, Shock), Heat propagation, and band crossings.
  Not yet wired: gear spent, consumables used, Debt and Ledger spends,
  travel legs. The event log is local-only; it has no cloud-sync seam of
  its own the way the roll log does.
- **Campaign Packs (authored content).** Done. `content/schema/dossier.ts`
  defines the pack shape (worlds, sites, files, agendas, research);
  `game/dossier.ts` parses, merges by id, and reports dangling references;
  `stores/dossierStore.ts` holds it; `gm-map/DossierPanel.tsx` is the editor
  and the JSON import/export console, behind the GM console's Dossier tab.
  The authoring spec is `CONTENT_AUTHORING.md` and the worked example is
  `packs/tech-world.json`, validated on every test run by
  `game/packs.test.ts`. Faction records gained `publicFace` and
  `hiddenAgenda` (campaignStateStore persist version 1).
  Not yet done: packs are local-only (`dod-dossier-v1`), dossier sites are
  not placed on the painted map, and an agenda links to a tracked faction by
  name rather than by id.
- **Sheet to encounter integration.** Firing from a sheet does not target a
  combatant; net successes are re-entered by hand in the tracker.
- **Export / import** of local characters and campaign state. The Dossier's
  authored content already round-trips as a pack; characters and Chapter 19
  settlement/faction records do not.

---

## Environment notes

- **Local vs cloud.** `app/.env.local` presence enables Supabase. Renaming it
  to `.env.local.disabled` drops the app into Local Mode (synthetic identity,
  `localStorage`). Vite hot-reloads the change. Restore it when finished.
- **Party sharing needs migration `0010`.** `supabase/migrations/0010_party_characters.sql`
  adds the RLS policy letting campaign members read one another's shared
  characters. Until it is applied to the database, the Campaigns "Party"
  roster and the GM console Party panel show only local characters.
- **One known failing test.** `src/lib/characters/characters.test.ts` fails
  because the sandbox blocks the Supabase host. It is an egress limitation,
  not a code fault. Everything else should pass.
