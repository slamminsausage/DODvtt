# Authoring campaign content

This is the spec for a **Campaign Pack**: one JSON file carrying the worlds,
sites, files, agendas, and research a table invents on top of the published
setting. It exists so campaign content can be written outside the app (by hand,
or by asking Claude) and installed without touching code.

Schema: `app/src/content/schema/dossier.ts`
Merge and validation: `app/src/game/dossier.ts`
Worked example: `packs/tech-world.json`

## Getting a pack into the app

GM Console -> **Dossier** -> **Pack** -> paste the JSON -> **Install pack**.

The same panel copies the whole current dossier back out as a pack, so a
campaign can be exported, edited, and reinstalled.

`id` is the merge key. A record whose id already exists is **replaced in
place**; anything else is appended. Sections a pack omits are left alone. That
makes a pack safe to import twice: you get an update, not a duplicate. Choose
stable, readable ids (`tech-world`, `tw-fab-nine`, `tw-file-9c-log`) and reuse
them when you revise.

## Asking Claude for a pack

The format exists to make this request answerable in one shot:

> Make a terminal on the planet Tech-World reflecting the Ge-De-Co / Black
> Talon cartels' hidden agenda and the political agenda to remove Ge-De-Co from
> Tech-World. Seed in some Builder Tech research.

Point Claude at this file and ask for a Campaign Pack. A useful request names
four things:

1. **Where it hangs.** The world, and the site on it. If neither exists yet,
   ask for them in the same pack; a pack that references a world it does not
   define still installs, but the Pack panel will flag the dangling reference.
2. **What is publicly true**, which is what the table sees first.
3. **What is actually true**, which goes in the `gm` / `hiddenGoal` /
   `reveals` fields and never in the `body`.
4. **How it gets found.** The `access` level and the `redactions`: what the file
   will not surrender on a first reading.

The pack that answers the request above is `packs/tech-world.json`. It is worth
reading before writing a new one, because it shows the shape the fields are
meant to carry: a public rivalry that is cover for a shared supply chain, a
reform bloc that is genuinely sincere and genuinely bought, and a research note
whose author is already missing.

## House style

- **No em-dashes.** Anywhere. This is enforced by a test over `/packs`.
- A file's `body` is read aloud or handed over. Write it as the artefact, not as
  a description of the artefact. Machine voices use flat declarative caps; field
  notes are a person writing fast.
- Put nothing in `body` that the players are not allowed to have. The GM-only
  fields exist for a reason and the Dossier UI keeps them apart.
- Every hidden thing needs a **tell**: something the table can notice before it
  is explained. An agenda's `tells` array is one line per clock segment.

## The pack

```jsonc
{
  "meta": { "id": "...", "name": "...", "author": "", "version": "1", "summary": "" },
  "worlds":    [ /* WorldProfile */ ],
  "sites":     [ /* SiteProfile */ ],
  "documents": [ /* CampaignDocument */ ],
  "agendas":   [ /* Agenda */ ],
  "research":  [ /* ResearchProgram */ ]
}
```

`meta` is required. Every array defaults to empty, so a pack carrying a single
terminal log is as valid as one that seeds a planet. Every field below except
`id`, `name` / `title`, and a site's `worldId` has a default, so write only what
you care about.

### World

| Field | Notes |
| --- | --- |
| `id` | Stable slug, e.g. `tech-world`. |
| `name` | Display name. |
| `kind` | `planet` \| `moon` \| `station` \| `ship` \| `orbital` \| `reach`. Default `planet`. |
| `summary` | What a Posse is told on approach. Player-facing. |
| `control` | Who actually runs the place, whatever the charter says. |
| `gm` | GM only: what is really going on. |
| `notes` | Anything else. Heat character, travel, tone. |

### Site

| Field | Notes |
| --- | --- |
| `id`, `name` | As above. |
| `worldId` | **Required.** The world this sits on. |
| `kind` | `settlement` \| `facility` \| `terminal` \| `ruin` \| `route` \| `orbital` \| `wreck` \| `camp`. Default `facility`. |
| `summary` | Player-facing. |
| `holder` | Who holds it, if anyone. |
| `gm`, `notes` | GM only. |

A terminal is a **site** of kind `terminal` plus one or more **documents**
filed against it. Keep them separate: the site is the thing in the world you
have to reach, the document is the text you get when you do.

### Document (a "file")

| Field | Notes |
| --- | --- |
| `id`, `title` | As above. |
| `kind` | `terminal` \| `dossier` \| `transmission` \| `research` \| `ledger` \| `manifest` \| `testimony` \| `notice`. Default `terminal`. |
| `worldId`, `siteId` | Optional. Where it is found. |
| `access` | `open` \| `restricted` \| `sealed` \| `black`. Default `restricted`. Not a rule; a prompt for the opposition pool. |
| `voice` | `engine` \| `cia` \| `iem` \| `field`. Default `engine`. |
| `author` | The header line: who filed it, under what code. |
| `filed` | In-world date stamp. Free text, so any calendar works. |
| `body` | The text itself. `\n\n` between paragraphs. Player-facing. |
| `redactions` | Array. What the file will not give up yet, and what reaching it would take. |
| `reveals` | Array. GM only: what the table learns by reading it. |
| `agendaIds` | Array. Agendas this file is evidence for. |

### Agenda

What a faction is actually doing, and the clock it is doing it on.

| Field | Notes |
| --- | --- |
| `id`, `title` | As above. |
| `factionName` | Free text. `factionId` optionally links a tracked faction. |
| `worldId` | Optional. |
| `publicGoal` | What it says it wants. Player-facing. |
| `hiddenGoal` | What it is actually pursuing. GM only. |
| `actors` | Who is doing it, by name where it matters. |
| `obstacles` | What stands in the way, including rival agendas. |
| `clock` | `{ name, total (1-12), filled, caption }`. Default 0/6. |
| `tells` | Array, one line per segment: what the table notices as it fills. |
| `notes` | The pressure point, usually. |

### Research

| Field | Notes |
| --- | --- |
| `id`, `name` | As above. |
| `subject` | The body of knowledge, e.g. `Builder Tech`. |
| `status` | `rumoured` \| `active` \| `stalled` \| `suppressed` \| `recovered`. Default `active`. |
| `worldId`, `siteId` | Optional. |
| `sponsor` | Who runs it and why. |
| `findings` | What has been established. |
| `risk` | What it costs to continue, and who pays. |
| `requirements` | What a Posse would have to supply to move it forward. |
| `unlocks` | What finishing it puts in play. |
| `clock` | As above. |
| `notes` | GM only. |

## Validation

The Pack panel reports two things separately:

- **Rejected.** The JSON did not parse, or a field is the wrong shape. The error
  names the path (`worlds.0.kind: Invalid enum value`). Nothing is installed.
- **Unresolved references.** The pack installed, but something points at a world
  or site the dossier does not contain. This is a warning, not an error: a pack
  may reasonably arrive before the world it names.

`app/src/game/packs.test.ts` validates every file in `/packs` on each test run,
so shipped examples cannot drift from the schema.

## What this does not cover yet

- Packs are **local-first**, persisted to `localStorage` under `dod-dossier-v1`.
  There is no cloud-sync seam yet, so a pack is installed per browser.
- Sites are not placed on the painted map of The Dry. That map's locations come
  from `app/src/content/data/regions.ts` and from `customLocationsStore`, which
  carries viewBox coordinates. Dossier sites are world-scoped records, not map
  pins.
- Faction records (Chapter 19) live in the Campaign tab, not in a pack. They
  carry their own `publicFace` and `hiddenAgenda` fields; link an agenda to one
  by name for now.
