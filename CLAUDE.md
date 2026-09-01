# Working on this repo

Dead Orbit Decay: a utopian-decay sci-fi TTRPG and its companion VTT.
Read this before changing anything; it captures the conventions and the
traps that have actually bitten in this codebase.

## Layout

```
app/                      React 18 + TypeScript + Vite
  src/game/               Pure rules engine. No React. Every module has a .test.ts.
  src/content/data/       Seeded game content (gear, skills, roles, perks, NPCs, regions...).
  src/content/schema/     Zod schemas for content shapes.
  src/features/           UI by feature (characters, gm-map, campaigns, codex...).
  src/lib/stores/         Zustand stores (persisted where useful).
  src/lib/characters/     Character repository (local + Supabase), hooks, schema.
  supabase/migrations/    SQL. Applied by hand to the project's database.
assets/                   Rulebook PDF, the painted map, brand marks.
packs/                    Campaign Packs: authored campaign content as JSON.
VTT_REFERENCE.md          Rules source of truth for the app.
IMPLEMENTATION_STATUS.md  What is built, what is not, known gaps.
CONTENT_AUTHORING.md      Campaign Pack format. Read before authoring content.
lore.md                   Narrative/setting copy.
```

## The rules pipeline

`Core Rulebook` -> `VTT_REFERENCE.md` -> `src/game/*` + `src/content/data/*` -> UI

- **The reference doc leads. The app follows.** A v1.1 review found the app
  had silently drifted from the doc on Role skills and several combat terms.
  If the two disagree, check the book and fix the app.
- Rules logic belongs in `src/game/` as **pure functions with tests**, never
  inline in a component. UI reads from those modules.
- Content lives in `src/content/data/` and is re-exported from
  `content/data/index.ts`.

## Conventions

- **No em-dashes** anywhere in repo content (prose, comments, UI copy).
- Comments explain *why*, and cite the rulebook chapter when encoding a rule.
- Match the surrounding code's density and idiom. Inline styles with CSS
  custom properties (`var(--space-4)`, `var(--bone-100)`) are the norm here.
- Tag variants are a fixed set: `neutral, rust, engine, ok, warn, danger,
  dead, solid`. Anything else silently renders wrong.
- Keep `VTT_REFERENCE.md` and `IMPLEMENTATION_STATUS.md` updated alongside
  rules changes.

## Verifying work

```bash
cd app
npx tsc --noEmit          # must be clean
npx vitest run            # 1 known failure, see below
```

- **Known failing test:** `src/lib/characters/characters.test.ts` cannot
  reach the Supabase host from the sandbox. Network egress, not a bug. Do not
  "fix" it by changing app code.
- **Visual checks** use Playwright imported by absolute path:
  `/opt/node22/lib/node_modules/playwright/index.mjs`. Seed state through
  `localStorage` keys `dod-characters-v1` (characters) and `dod-combat-v1`
  (encounters), then screenshot.
- To screenshot, put the app in **Local Mode** first: rename
  `app/.env.local` to `app/.env.local.disabled` (Vite hot-reloads), take the
  shots, then **restore it**. Leaving it disabled changes how the app boots.

## Traps

1. **The working tree drifts.** In this environment the local checkout has
   repeatedly reset to an older commit between turns, silently reverting
   work. **The remote branch is the source of truth.** Start a task with:
   ```bash
   git fetch origin <branch> && git rev-parse --short HEAD origin/<branch>
   ```
   If they differ, `git checkout -B <branch> origin/<branch>` before editing,
   and push after every meaningful change.
2. **`main` moves under you.** Other sources merge into `main` (including
   asset uploads). Before starting, check whether `main` is ahead and rebase
   onto it, or you will revert someone else's merged work.
3. **Hooks after early returns.** `SheetPage` returns early while loading. A
   `useMemo`/`useState` added below that point causes "Rendered more hooks
   than during the previous render". Keep hooks above the guards.
4. **Cloud-only features cannot be verified here.** Campaigns, party sharing,
   and realtime sync need Supabase. Typecheck them, smoke-test that the page
   renders in Local Mode, and say plainly that the live path is unverified.

## Git

Work on the assigned feature branch, commit with a descriptive body, and
push. Do not open a PR unless asked. Commit trailers:

```
Co-Authored-By: Claude Opus 4.8 <noreply@anthropic.com>
Claude-Session: <session url>
```
