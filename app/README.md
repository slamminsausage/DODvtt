# Dead Orbit Decay, Companion App

A field companion and (eventually) virtual tabletop for **Dead Orbit Decay**,
built on the repo's existing design system. It teaches the game as much as it
runs it: an in-app Quickstart, the Field Codex rulebook, character tools, a GM
map, and a shared resolution engine.

This app lives in `app/` and treats the rest of the repo (`/tokens`,
`/components`, `/ui_kits`, `/guidelines`, …) as a **read-only design + content
reference**. Nothing there is modified.

## Stack

- **Vite + React 18 + TypeScript**
- **React Router** (app shell + nested routes)
- **TanStack Query** + **Zustand** (server / client state, the realtime seam)
- **React Hook Form + Zod** (point-buy validation; Zod also = content contracts)
- **Supabase** (auth, Postgres + RLS, realtime), optional; the app runs
  local-only when env vars are absent
- **Vitest + Testing Library** (the `game/` rules layer is the priority suite)

## Getting started

```bash
cd app
npm install
npm run dev          # http://localhost:5173
```

Cloud sync is optional. To enable accounts + persistence, copy `.env.example`
to `.env.local` and fill in your Supabase project URL + anon key, then apply
`supabase/migrations/0001_init.sql`. Without these, the app runs in **Local
Mode** with a synthetic operator identity.

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with HMR |
| `npm run build` | Typecheck + production build |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test` | Vitest (game logic + components) |
| `npm run lint` | ESLint |

## Architecture

```
src/
  styles/      design tokens (ported verbatim from /tokens) + base reset
  game/        PURE, framework-free rules engine, the single source of truth
               (dice, heat, characteristics, region, pressure, point-buy)
  ui/          typed component library (the ported design system)
  content/     schema-first, data-driven content (Zod schemas + seeded data
               + the Codex block-renderer registry)
  lib/         supabase client, auth provider (+ future queries/stores)
  features/    onboarding, codex, characters, gm-map, resolution, styleguide
  app-shell/   layout, nav, auth gate, route config
supabase/      SQL migrations (schema + RLS, multiplayer-shaped from day one)
```

Two load-bearing decisions:

1. **`game/` is the canon.** Every feature consumes the same tested rules
   (e.g. dice scoring `4–5=1, 6=2`, Heat zones `4/9/14/19/24`, point-buy 72).
2. **Shared state is campaign-scoped + version-stamped from day one.** Adding
   live multiplayer later is wiring (broaden RLS, subscribe to Realtime), not a
   rewrite.

## Roadmap

- **Phase 0, Foundation** ✅ build, token/component port, `game/` engine, app
  shell + auth, content schemas, Supabase schema, styleguide.
- **Phase 1, Codex + Onboarding** ✅ in-app rulebook (data-driven) + Quickstart
  landing with a live dice demo.
- **Phase 2, Character creation + sheets** ✅ point-buy builder (72 pts, 6–18
  caps, live dice + derived Grit/movement, lineages/skills), six pregens as
  templates, and an interactive sheet (roll, degrade gear, track Grit) with
  persistence via a local/cloud repository.
- **Phase 3, GM map + encounter tracker** ✅ the surveyed disc of The Dry (30
  locations / 7 regions, Heat halos, derived regional Heat, Pressure Tracks),
  a region ledger + Consensus telemetry, and an encounter tracker (initiative,
  Hits/Wounds per the combat rules). Map state persists via a Zustand store
  (localStorage now; swaps to Supabase map_state per campaign with the VTT).
- **Phase 4, Golden Loop resolution engine** ✅ Declare Intent → Build Pools
  (from a saved Gunslinger's Characteristic + trained skill + modifiers) → Roll
  & Count → Resolve Outcome (bands via `outcomeBand`) → Move Systems (push Heat
  onto the selected map location) → World Responds, with a persisted roll log.
- **Phase 5, Live multiplayer VTT** ✅ campaigns (create / join by code, member
  roster), realtime sync of map Heat / Pressure / tokens, **the Golden Loop roll
  feed, and the encounter tracker** via Supabase postgres_changes, Presence ("N
  online"), and movable tokens you can drag on the shared disc. Every roll from
  the Resolution page write-throughs to the campaign's `roll_log` and lands in
  every player's feed, attributed to the operator who made it (own / local rolls
  stay unlabelled). The initiative order / Grit / Wounds tracker is shared GM
  state (`combat_state`, one jsonb row per campaign, last-write-wins) that now
  also survives tab switches. Cloud-only: activates with a configured Supabase
  project + the migrations; Local Mode shows a notice and stays solo. Migration
  `0002` adds the join code, broadens RLS from owner to campaign member, and
  enables Realtime on the shared tables (`roll_log` included); `0003` adds the
  shared `combat_state`.
- **Phase 5.2, Shared tactical battlemap** ✅ a Battlemap tab on the GM console:
  upload a map image, set an adjustable grid, drag tokens that snap to cell
  centres, and measure distance in cells / feet. Multiplayer: grid settings and
  tokens sync via `battlemap_state` (one jsonb row per campaign, last-write-wins;
  token drags write through once, on drop). The map image is too large for a
  realtime row, so it lives in a public `battlemaps` Storage bucket keyed by
  campaign id, with member-scoped write policies; the row carries only its URL.
  Migration `0004` adds the table, the bucket, and the Storage RLS. Local Mode
  keeps the map as a browser-local data URL.
