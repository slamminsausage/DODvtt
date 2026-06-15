# Handoff: Dead Orbit Decay Design System

## Overview

This is the **design system** for Dead Orbit Decay — a grungy, rusty, desolate design language built around the game's utopian-decay narrative. The system defines:

- **Color palette** — two tonal poles (ink void ↔ bone off-white), rust/heat accent scales, three Force colors (Engine amber, CIA bone, IEM ash), and six Characteristic colors (INT/WIL/STR/AGI/CHA/TEC)
- **Typography** — display (condensed, angular), body (warm sans), and mono (technical readout) families with defined scales
- **Component library** — Button, Panel, Tag, Stamp, Divider, DicePool, HeatGauge, PressureTrack, and more
- **Lore reference** — canonical V2 manuscript digest (the three forces, Periphery regions, Gunslinger code, Lineages, Advisory Lexicon, and Annihilation Archive)
- **Field Codex** — interactive rulebook reader with 9 chapters covering the Golden Loop, character creation, combat, Heat escalation, and the three forces

The system is **not a product UI kit**. It is a design foundation for anything built in the Dead Orbit Decay universe — VTTs, character managers, field references, and more.

## Fidelity

This is a **high-fidelity design system**:
- All colors are exact hex values (in `tokens/colors.css`)
- Typography uses specific font families, sizes, weights, and line-height values
- Components have defined states (hover, active, focus, disabled)
- The Field Codex demonstrates interactive reading layout and content block rendering
- Lore cards are specimen references — exact design language for in-world surfaces

A developer implementing this should **recreate the visual foundation pixel-perfectly** using the codebase's framework (React, Vue, etc.), then build product features on top of it. The system defines the aesthetic; the product defines the interaction.

## Design System Structure

```
guidelines/
  ├─ color-*.html          # Color specimen cards (roles, heat states, characteristics, forces)
  ├─ type-*.html           # Type specimen cards
  ├─ lore-*.html           # 7 lore cards (premise, forces, regions, gunslingers, lineages, lexicon, archive)
  ├─ lore.md               # Canonical V2 lore digest — READ THIS for any lore/copy question
  └─ [spacing, radius, shadows]

tokens/
  ├─ colors.css            # All color tokens (ink, bone, rust, forces, characteristics, heat states)
  ├─ typography.css        # Font families, sizes, weights, line-height, letter-spacing scales
  └─ base.css              # Reset, global spacing unit, clip-path utilities

components/
  ├─ core/                 # Button, Panel, Tag, Stamp, Divider
  ├─ data/                 # DicePool, HeatGauge, PressureTrack
  └─ [*.d.ts + *.jsx]      # Component definitions + JSX implementations

ui_kits/
  ├─ character-sheet/      # Pre-generated Gunslinger data + sheet UI
  ├─ field-codex/          # Interactive rulebook reader (9 chapters)
  └─ [*.jsx + content.js]  # Component + content data

templates/
  ├─ character-sheet/      # Reusable DC template for character sheets
  └─ pitch-deck/           # Reusable DC template for pitch presentations

_ds_bundle.js             # Compiled design system bundle (auto-generated)
_ds_manifest.json         # Metadata on components, cards, tokens (auto-generated)
```

## Key Design Values

### Colors (hex + CSS var)

**Tonal Poles:**
- `--ink-void`: #0a0a0a (pure black, telemetry silence)
- `--bone-50`: #f4efec (off-white, legibility)

**Rust/Heat Accent:**
- `--rust-400`: #c85d30 (lit rust, agility, mid-tier heat)
- `--rust-500`: #a84928 (deeper rust)
- `--rust-600`: #8a3620 (blood-deep rust)
- Heat ladder: Dormant (teal) → Warm (amber) → Hot (rust-400) → Critical (rust-600) → Intervention (void with amber scanlines)

**The Three Forces:**
- `--force-engine`: #d8a23e (Consensus Engine — amber telemetry)
- `--force-cia`: #c4b59c (CIA — advisory bone)
- `--force-iem`: #5a504a (IEM — ash, absence)

**Characteristics (six):**
- `--char-int`: #5a8a82 (Intellect — teal, systems)
- `--char-wil`: #7d4a8a (Willpower — faded violet, refusal)
- `--char-str`: #9e2a17 (Strength — blood, enforcement)
- `--char-agi`: #c85d30 (Agility — lit rust, motion)
- `--char-cha`: #c08a2e (Charisma — amber, propagation)
- `--char-tec`: #6f8a4e (Technical — lichen, leverage)

### Typography

**Display (condensed, angular):**
- Font: `Orbitron` or fallback `Courier New` (monospaced fallback for technical tone)
- Sizes: `--fs-display-l` (48px) → `--fs-display-s` (20px)
- Weight: `--fw-bold` (700)
- Usage: headers, labels, system nouns (HEAT, PRESSURE, GUNSLINGER, etc.)

**Body (warm sans):**
- Font: `Atkinson Hyperlegible` or fallback `system-ui`
- Sizes: `--fs-body` (16px) → `--fs-body-s` (14px)
- Weight: `--fw-regular` (400) / `--fw-semibold` (600)
- Usage: prose, descriptions, advisory language (CIA lexicon)

**Mono (technical readout):**
- Font: `IBM Plex Mono` or fallback `Courier New`
- Sizes: `--fs-caption` (12px) → `--fs-title` (32px in context)
- Letter-spacing: `--ls-mono` (0.18em)
- Usage: Engine telemetry, labels, stamped metadata

### Component Behaviors

**Button:**
- Default: `--rust-500` background, `--bone-50` text
- Hover: `--rust-600`
- Active: `--ink-900` with `--rust-400` text
- Disabled: `--ink-800` with `--text-faint`

**Panel:**
- Background: `--surface-1` (`var(--ink-900)`)
- Border: `--border-hairline` (1px `--ink-700`)
- Padding: 16–20px (contextual)
- Clip-path: `var(--clip-notch-tr)` (top-right 8px notch)

**Tag / Stamp:**
- Inline labels in mono, uppercase, ~9px
- Color: `--text-faint` or role-specific
- No padding by design (tight fit)

**DicePool:**
- Shows d6 count + total modifier
- Tallies successes (4–5 = 1, 6 = 2)
- Used in Field Codex and character interactions

**HeatGauge / PressureTrack:**
- Horizontal bars tracking state across a ladder
- Colors inherit from Heat/Pressure token scales
- Interactive (click to increment/decrement in some contexts)

## Lore & Voice

**Read first:** `guidelines/lore.md` — the canonical V2 manuscript digest. It covers:
- The Golden Loop (the core play cycle)
- The Three Forces (Engine, CIA, IEM)
- The Periphery (The Dry, The Belt, Verdant Core)
- Gunslinger code + arbitration ladder
- Six Lineages (Baseline, Drifters, Gravs, Tenders, Spliced, Longcount)
- Advisory Lexicon (raw Engine truth → CIA euphemism)
- Annihilation Archive (whispered events)

**Institutional Registers** (copy rule — three distinct voices):

1. **Engine (mono, amber, clinical):** Telemetry, variance, corrections. ALL CAPS, numeric, no emotion.
   ```
   CONSENSUS// REGION: THE DRY — STATUS: UNRELIABLE
   RECOVERY P<0.06 · CONTAINMENT VALUE EXCEEDED
   ```

2. **CIA (body italic, bone/paper, euphemistic):** Advisory language. Conditional futures, never absolutes. Withholds certainty.
   ```
   "Intervention is deferred pending regional stabilization indicators."
   ```

3. **IEM (ash, near-silent, terminal):** State of world, not agency. Erasure, not drama.
   ```
   MANDATE CONDITIONS SATISFIED. TELEMETRY NO LONGER AVAILABLE.
   ```

**System Nouns** (capitalize always): Heat, Pressure, Grit, Debt, Posse, The Periphery, The Dry, The Belt, Helios Reach, Consensus Engine, CIA, IEM, Intervention, Gunslinger, Vector, Telemetry, Confidence, Throttle, Reclassification, Propagation.

## Field Codex (Interactive Rulebook)

The Field Codex (`ui_kits/field-codex/`) is a live reader demonstrating interactive content layout:

**9 Chapters:**
- 00 The Premise
- 01 The Golden Loop (outcome bands + dice legend)
- 02 Gunslingers & Posses (arbitration ladder)
- 03 Creating a Gunslinger (Characteristics + Lineages tables)
- 04 Combat in the Periphery (Hits / Wounds / Shock rules)
- 05 Heat & Escalation
- 06 The Three Forces (mono readout specimen)
- 07 Life on the Periphery
- 08 Debt & Consequences

**Block Types Supported:**
- `paragraph` — flowing body text
- `callout` — highlighted context (tone: engine / cia / rust / heat)
- `quote` — pull quote with left border
- `table` — field tables (outcome bands, stats, rules)
- `steps` — numbered procedure (arbitration ladder)
- `mono` — monospaced Engine telemetry readout
- `diceLegend` — d6 success notation
- `heatLadder` — the five Heat states

Content is in `content.js`; the React component (`Codex.jsx`) renders via sidebar navigation. This is the reference for how to build lore/rulebook surfaces in the product.

## Specimen Cards (Design System Tab)

The `guidelines/` folder contains **@dsCard** tagged HTML files, visible in the Design System browser tab:

**Colors Group:**
- `color-roles.html` — six role colors
- `color-heatstates.html` — the five Heat states
- `color-characteristics.html` — six Characteristic colors (INT/WIL/STR/AGI/CHA/TEC)

**Lore Group:**
- `lore-01-premise.html` — the premise + setting
- `lore-02-forces.html` — the three forces side-by-side
- `lore-03-regions.html` — Periphery regions
- `lore-04-gunslingers.html` — code + arbitration ladder
- `lore-05-lineages.html` — all six lineages with traits/flaws
- `lore-06-lexicon.html` — raw truth ↔ advisory translation
- `lore-07-archive.html` — annihilation events (Virex, Pale Arc, Quiet World)

**Type Group:**
- `type-labels.html` — mono labels and stamps
- And typography scales (to be added)

## Files

### Critical for Implementation

- **`tokens/colors.css`** — all color tokens (copy hex values into your design system)
- **`tokens/typography.css`** — font families, scales, line-height, letter-spacing
- **`tokens/base.css`** — reset, spacing unit (`--unit: 4px`), clip-path utilities
- **`guidelines/lore.md`** — canonical lore reference (copy for any in-world text)

### Components to Reference

The source design system contains these components. When implementing in your VTT, use the `.jsx` files as specifications (prop names, visual behavior, state handling) but implement them in your codebase's native framework:

- **Button** — primary action button (see `components/core/Button.jsx`)
- **Panel** — surface container (see `components/core/Panel.jsx`)
- **Tag** — inline label (see `components/core/Tag.jsx`)
- **DicePool** — dice pool visualization (see `components/data/DicePool.jsx`)
- **HeatGauge** — Heat state tracker (see `components/data/HeatGauge.jsx`)

Do not copy these files directly into your codebase. Reference them for the visual spec and API, then build in your framework.

**UI Kits to Reference**

The source design system contains these interactive examples. When implementing in your VTT, reference them for layout/interaction patterns but build in your codebase:

- **Field Codex** (`ui_kits/field-codex/`) — interactive rulebook reader with 9 chapters, sidebar nav, and content block rendering (Codex.jsx + content.js show the pattern)
- **Character Sheet** (`ui_kits/character-sheet/`) — character data display (reference for sheet layout; data needs V2 Characteristics update)

## Interactions & State

**Field Codex:**
- Chapter selection via sidebar nav
- Smooth scroll to selected chapter
- Metadata (code, title, lede) updates per chapter
- No external data loading — all content is bundled in `content.js`

**Components (typical patterns):**
- **Button:** On click → action callback (varies by context)
- **HeatGauge:** Click to cycle through Heat states; persists if using localStorage
- **DicePool:** Display-only in some contexts, interactive (tap to roll) in others

**Responsive:**
- System is designed for desktop (1180px wide minimum for reader)
- Component library adapts to mobile but prioritizes readability at 16px baseline

## No External Dependencies

This system is **pure CSS + vanilla JS / React**. No icon libraries, no animation frameworks, no npm packages beyond React (already in the codebase if using it). Colors, spacing, and type are first-class tokens; shapes and lines are CSS or simple SVG.

## Next Steps for Implementation

1. **Copy tokens** (`colors.css`, `typography.css`, `base.css`) into your codebase's design-token layer
2. **Reference lore.md** before writing any in-world UI copy — it enforces voice consistency
3. **Implement components** using your framework (React, Vue, etc.); match the visual spec in the `.jsx` files but use your codebase's patterns
4. **Build on top:** This system is a foundation. Your VTT / character manager / display tool sits above it, using these tokens and components as the aesthetic base
5. **Extend specimen cards** for your product's specific surfaces — use the lore cards as the model

The design system is **stable as of V2 manuscript**. Lore, colors, and type will not drift; product UI will sit cleanly on top of it.
