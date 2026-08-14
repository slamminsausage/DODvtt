# Dead Orbit Decay - VTT Mechanics Reference

A distilled, implementation-focused reference of every rules system in the *Dead Orbit Decay* Core Rulebook (286 pages), organized for building a virtual tabletop: the dice engine, the character model, character creation, progression, combat, the campaign-pressure trackers, and the full compendium of gear, vehicles, NPCs, perks, and mutations.

This document covers the **mechanics** the VTT must implement. Setting, lore, and copy live in `lore.md` and the `guidelines/` lore cards. Page numbers reference the Core Rulebook PDF (`assets/Dead_Orbit_Decay_Core_Rulebook.pdf`).

> **Verified against Core Rulebook v1.1 Final Master (2026-08-14).** Skills and adjacency, Role Proficient Skills, point buy, derived values, the Bubble System, Heat bands, combat (critical damage, Wound/Grit, Shock, Reactions, range), Debt uses, and the gear catalog were checked line by line and match. v1.1 wording changes folded in: **Critical Rank** (unrelated to NPC Tier), Shock as an immediate result rather than a lasting condition, and the explicit **Dropped** procedure. See `IMPLEMENTATION_STATUS.md` for what the app implements and where it still lags this document.

**Contents**

1. [Core Concepts](#1-core-concepts)
2. [The Resolution Engine (Golden Loop)](#2-the-resolution-engine-golden-loop)
3. [Characteristics](#3-characteristics)
4. [The 36 Skills & Adjacency](#4-the-36-skills--adjacency)
5. [Lineages](#5-lineages)
6. [Roles](#6-roles)
7. [Character Creation](#7-character-creation)
8. [Derived Values](#8-derived-values)
9. [The Bubble System (Progression)](#9-the-bubble-system-progression)
10. [Conflict & Harm (Combat)](#10-conflict--harm-combat)
11. [Heat, Pressure & Consequence](#11-heat-pressure--consequence)
12. [Gear & Commerce](#12-gear--commerce)
13. [Vehicles, Mounts & Pursuit](#13-vehicles-mounts--pursuit)
14. [Opposition & NPCs](#14-opposition--npcs)
15. [The Signature Loadout (Perks & Mutations)](#15-the-signature-loadout-perks--mutations)
16. [Character Sheet Data Model](#16-character-sheet-data-model)
17. [Travelling the Dry](#17-travelling-the-dry)
18. [Running the Game (GM)](#18-running-the-game-gm)
19. [Settlements, Factions & Campaign State](#19-settlements-factions--campaign-state)
20. [Powers of the Reach](#20-powers-of-the-reach)

---

## 1. Core Concepts

| Term | Meaning |
|---|---|
| **Gunslinger** | Any player character, regardless of Role. Someone sent where law, infrastructure, negotiation, and employment have already failed. |
| **Posse** | The player group. Owns shared resources (Debt Tokens). |
| **Dice** | Pools of **d6** only. Read per-die: **1-3 = 0 successes, 4-5 = 1, 6 = 2**. Never sum face values (except Initiative). |
| **Net Successes** | Acting successes minus opposition successes. Drives every outcome. |
| **Grit** | Immediate capacity to absorb harm before a Wound. Not a Characteristic; adds no dice. |
| **Wound** | Serious injury. 3 Wounds (Mortal) = dying. |
| **Heat** | Systemic *attention*. Two axes: Local/Regional scope, Action/Pattern source. |
| **Pressure** | A named local problem getting *worse* on a segmented track. |
| **Debt Token** | Shared Posse leverage (max 5) earned by taking the harder path; spent to improve a roll. |
| **Ledger** | GM-held pool of spent Debt Tokens (max 5); spent later to collect obligations. |
| **SU / VC** | Scrap Units (Dry currency) and Verdant Credits (Core currency). 1 VC = 10 SU nominal. |
| **Square** | Grid unit of movement/range. Combat assumes a grid. |

**Six Roles:** Gunman, Mechanic, Wanderer, Speaker, Outlaw, Pugilist.
**Six Characteristics:** INT, WIL, STR, AGI, CHA, TEC.
**Six Lineages:** Baseline, Voidborn, Heavyworld, Terraformer, Augmented, Longevist.

---

## 2. The Resolution Engine (Golden Loop)

*Pages 18-26.* One procedure underlies everything. Combat and every subsystem is a narrowing of this loop.

### When to roll
Roll **only** when the outcome is uncertain **and** failure would change the situation. Both must be true.

| Situation | Procedure |
|---|---|
| Certain and consequence-free | No roll. Action succeeds, play advances. |
| Uncertain but consequence-free | No roll. Choose the most useful/interesting outcome. |
| Uncertain and consequential | Use the Golden Loop. |
| Impossible in the current fiction | No roll. The character must change situation, approach, or tools first. |

### The Golden Loop (steps)
1. **Declare Intent** - the concrete, testable outcome the actor wants true when the exchange ends. ("The guard leaves the checkpoint," not "I use Deception.")
2. **Establish Approach & Stakes** - approach picks the Characteristic + Skill + gear + position; stakes are what becomes true on failure.
3. **Build the Acting Pool.**
4. **Build the Opposition.**
5. **Roll & count successes** (both sides).
6. **Subtract** opposition successes from acting successes = **Net Successes.**
7. **Read the outcome band.**
8. **Apply** the result, its cost, and every system it moves.

### Building the acting pool
Start with one relevant **Characteristic** + one relevant **Skill**. Every full 6 points in *either* source contributes **1d6**. Then apply modifiers.

| Pool component | Rule |
|---|---|
| Characteristic | Every full 6 points = 1d6 (12 = 2d6, 18 = 3d6). |
| Skill | Every full 6 points = 1d6. Skill 0-5 is untrained, adds no dice. |
| Circumstance | Concrete advantage +1d6; concrete hindrance -1d6. |
| Gear/ability | Use the exact modifier written by the item, perk, mutation, or condition. |

A pool may be reduced to **0d6** (produces 0 successes) but the action can still resolve against opposition. Ordinary circumstance normally caps at **+2d6 / -2d6**; specific gear/perks/Wounds may exceed it.

### Reading the dice
**1-3 → 0 · 4-5 → 1 · 6 → 2.** Total the successes across all dice. (Example: 2,5,6 = 0+1+2 = 3 successes.)

### Building opposition (System / environment ladder)
Used for infrastructure, automation, nature, locks, machinery, Consensus Engine procedures. **Distinct from NPC combat tiers.**

| System class | Pool | Typical resistance |
|---|---|---|
| Simple | 1d6 | Unattended latch, civilian terminal, familiar route. |
| Managed | 2d6 | Maintained infrastructure, routine oversight, trained procedure. |
| Regulated | 3d6 | Active control, serious security, CIA procedure. |
| Critical | 4d6+ | Load-bearing infrastructure, direct Engine involvement, exceptional hazards. |

An actively resisting person uses their own Characteristic + Skill pool instead.

### Circumstance modifiers
| Modifier | Examples |
|---|---|
| +1d6 advantage | Preparation, leverage, stable position, superior tools, compromised target. |
| +2d6 overwhelming | Two independent major edges. |
| -1d6 hindrance | Poor tools, bad footing, time pressure, partial info, injury, interference. |
| -2d6 severe | Two independent major problems. |

Modifiers must be concrete and stated **before** the roll.

### Advantage / Disadvantage
Changes **how** the pool is rolled, not how many dice. **Advantage:** roll the whole pool twice, keep the more-successes result. **Disadvantage:** roll twice, keep fewer. They cancel one-for-one and never stack beyond one extra roll. **Untrained actions (Skill 0-5) are rolled at disadvantage.**

### Outcome bands (noncombat)
| Net Successes | Outcome | Meaning |
|---|---|---|
| -3 or worse | Catastrophic Failure | Intent fails; situation materially worse (one severe or several linked consequences). |
| -1 to -2 | Failure | Intent does not happen; one stake comes due. |
| 0 | Success with Cost | Intent happens, but one established cost comes due (ties resolve here). |
| +1 to +2 | Success | Intent stands, no added cost. |
| +3 or more | Critical Success | Intent stands + 1 improvement per complete critical band. |

**Zero is a real success with a real price** - never retract the declared outcome.

### Critical successes (noncombat)
**Critical Rank** measures the strength of a critical result and is **unrelated to NPC Tier** (v1.1 wording).

| Net Successes | Critical Rank | Improvements |
|---|---|---|
| +3 to +5 | 1 | 1 |
| +6 to +8 | 2 | 2 |
| +9 to +11 | 3 | 3 |
| each further +3 | next | +1 |

**Improvement menu:** Greater effect · Faster · Quieter · More durable · Additional target · Extra information · Reduced expenditure.

### Consequence families
Position · Resources · Exposure · Pressure · Condition · Relationship. Success-with-Cost applies one cost; Failure applies one consequence + the failed intent; Catastrophic applies one severe or two linked consequences.

### Assistance & coordination
One **lead**; up to **two** helpers, each with a distinct contribution. Each helper resolves an **Assist Test** (opposed, usually Simple 1d6) *before* the lead rolls.

| Assist result | Effect on lead |
|---|---|
| Catastrophic Failure | Lead -2d6 + immediate complication. |
| Failure | Lead -1d6. |
| Success with Cost | Lead +1d6, plus a cost. |
| Success | Lead +1d6. |
| Critical Success | Lead +2d6. |

Total assistance is capped at **+2d6 / -2d6**; positive and negative cancel.

### Repeated & multi-stage actions
Never repeat the same roll against an unchanged situation. Long tasks resolve as a **sequence of distinct intents**, each rolled only when uncertain and consequential.

### Rerolls
Each Gunslinger has **one personal reroll per session.** After Net Successes are known but before consequences: reroll the entire acting pool, keep the same opposition result, and **accept the new result** (even if worse). **Adds +2 Action Heat** to the current region regardless of outcome.

### Debt Tokens (at the table)
Spend at most **one** token after Net Successes (and after any reroll), before consequences/Heat:

| Debt use | Effect |
|---|---|
| Avert catastrophe | Catastrophic Failure → Failure. |
| Force an opening | Failure → Success with Cost. |
| Pay the cost now | Success with Cost → Success. |
| Make success decisive | Success → Tier 1 Critical (+3 equivalent). |
| Hide the action | Prevent the Action Heat generated by this roll (instead of changing outcome). |

One token = one effect. It cannot both improve the result and hide the action, and never erases independent/Pattern Heat.

### Then the systems move
Apply outcome → costs/consequences → record Action Heat → apply Pattern Heat → advance Pressure → degrade gear, spend resources, mark harm → establish the new position.

---

## 3. Characteristics

*Page 29.* Six Characteristics. Score → dice by full groups of 6. Exact scores still matter (injury, ties, thresholds, derived values).

| Characteristic | Governs |
|---|---|
| **INT** Intellect | Analysis, memory, diagnosis, planning, investigation, recognizing structure. |
| **WIL** Will | Focus, conviction, emotional control, resistance to coercion, morale. |
| **STR** Strength | Force, durability, close combat, lifting, endurance, physical intimidation. |
| **AGI** Agility | Aim, reflex, balance, stealth, driving, evasion, precise movement. |
| **CHA** Charisma | Rapport, persuasion, deception, leadership, performance. |
| **TEC** Technical | Repair, engineering, computers, security bypass, modification. |

**Score → dice:**

| Score | Dice |
|---|---|
| 0-5 | 0d6 |
| 6-11 | 1d6 |
| 12-17 | 2d6 |
| 18-23 | 3d6 |
| 24-29 | 4d6 |
| each further 6 | +1d6 |

Creation cap 6-18; campaign cap normally **24** (mutations may exceed).

---

## 4. The 36 Skills & Adjacency

*Pages 32-34.* A roll normally combines one Characteristic + one Skill. Every full 6 Skill points = 1d6.

| Skill points | Status | Dice |
|---|---|---|
| 0-5 | Untrained | 0d6; rolled at **disadvantage** |
| 6-11 | Trained | 1d6 |
| 12-17 | Experienced | 2d6 |
| 18-23 | Expert | 3d6 |
| 24-29 | Exceptional | 4d6 |
| each further 6 | Mastery | +1d6 |

### The 36 Skills (grouped by governing Characteristic)

**INT:** Academics, Medicine, Tactics, Investigation, Tracking, Deduction
**WIL:** Insight, Faith, Resist, Inspire, Discipline, Esoteric
**STR:** Melee, Athletics, Survival, Endurance, Intimidation, Wrangle/Ride
**AGI:** Firearms, Evasion, Stealth, Drive, Reflex, Acrobatics
**CHA:** Charm, Deception, Persuasion, Leadership, Streetwise, Performance
**TEC:** Repair, Engineering, Computers, Scavenge, Infiltration, Modding

<details><summary>Full skill descriptions</summary>

| Char | Skill | Use |
|---|---|---|
| INT | Academics | Formal knowledge, history, science, institutions, documented precedent. |
| INT | Medicine | Diagnosis, treatment, stabilization, drugs, surgery, biological harm. |
| INT | Tactics | Reading a conflict, planning positions, anticipating force, coordinating action. |
| INT | Investigation | Examining scenes, collecting evidence, interviewing, identifying what is missing. |
| INT | Tracking | Following physical/behavioral traces, predicting a quarry's movement. |
| INT | Deduction | Connecting facts, identifying patterns, reasoning from incomplete info. |
| WIL | Insight | Reading motive, emotion, hesitation, sincerity. |
| WIL | Faith | Conviction, ritual, communal belief, action grounded in meaning. |
| WIL | Resist | Opposing coercion, fear, pain, intoxication, imposed behavior. |
| WIL | Inspire | Restoring courage, sustaining morale. |
| WIL | Discipline | Maintaining focus, procedure, aim, composure under threat. |
| WIL | Esoteric | Interpreting anomalies, Builder remnants, forbidden models. |
| STR | Melee | Striking, grappling, blocking, controlling at close range. |
| STR | Athletics | Climbing, jumping, swimming, lifting, sprinting, forceful movement. |
| STR | Survival | Enduring hostile environments, shelter, necessities, staying alive outside support. |
| STR | Endurance | Sustained exertion, resisting fatigue, holding breath, marching. |
| STR | Intimidation | Force, certainty, reputation, presence to make resistance costly. |
| STR | Wrangle/Ride | Handling animals/biological mounts under pressure. |
| AGI | Firearms | Aiming, firing, maintaining ranged weapons, selecting shots. |
| AGI | Evasion | Avoiding attacks, breaking lines of fire, escaping restraint. |
| AGI | Stealth | Remaining unseen/unheard, concealment, controlling signs of passage. |
| AGI | Drive | Operating ground vehicles, controlling speed/position, dangerous maneuvers. |
| AGI | Reflex | Immediate response, initiative, quick draws, catches. |
| AGI | Acrobatics | Balance, tumbling, controlled falls, narrow footing. |
| CHA | Charm | Rapport, ease, affection, personal trust. |
| CHA | Deception | Concealing truth, falsehoods, maintaining identities, controlling suspicion. |
| CHA | Persuasion | Changing a decision through reason, leverage, negotiation. |
| CHA | Leadership | Directing groups, setting priorities, coordinating people. |
| CHA | Streetwise | Informal power, criminal markets, favors, who controls access. |
| CHA | Performance | Holding attention through speech, music, display, storytelling. |
| TEC | Repair | Restoring a device, vehicle, weapon, or system to function. |
| TEC | Engineering | Designing, constructing, analyzing, or altering complex systems. |
| TEC | Computers | Software, networks, data, automation, encryption, digital control. |
| TEC | Scavenge | Finding usable material, recognizing components, judging condition. |
| TEC | Infiltration | Bypassing locks, alarms, access controls, seals, physical security. |
| TEC | Modding | Changing equipment beyond spec, integrating parts, specialized behavior. |

</details>

### Adjacency
Once a Skill reaches **6**, the character may spend future points on any Skill listed as adjacent to it. Adjacency is **directional** (grants permission to invest; adds no dice, removes no disadvantage by itself).

| Skill | Char | Adjacent |
|---|---|---|
| Academics | INT | Deduction, Investigation |
| Medicine | INT | Survival, Endurance |
| Tactics | INT | Leadership, Firearms |
| Investigation | INT | Tracking, Deduction |
| Tracking | INT | Survival, Investigation |
| Deduction | INT | Academics, Computers |
| Insight | WIL | Deception, Persuasion |
| Faith | WIL | Inspire, Discipline |
| Resist | WIL | Endurance, Discipline |
| Inspire | WIL | Leadership, Performance |
| Discipline | WIL | Resist, Esoteric |
| Esoteric | WIL | Insight, Discipline |
| Melee | STR | Athletics, Intimidation |
| Athletics | STR | Acrobatics, Endurance |
| Survival | STR | Tracking, Medicine |
| Endurance | STR | Resist, Athletics |
| Intimidation | STR | Leadership, Melee |
| Wrangle/Ride | STR | Drive, Athletics |
| Firearms | AGI | Reflex, Tactics |
| Evasion | AGI | Acrobatics, Stealth |
| Stealth | AGI | Infiltration, Evasion |
| Drive | AGI | Reflex, Wrangle/Ride |
| Reflex | AGI | Firearms, Evasion |
| Acrobatics | AGI | Athletics, Evasion |
| Charm | CHA | Persuasion, Performance |
| Deception | CHA | Insight, Performance |
| Persuasion | CHA | Leadership, Charm |
| Leadership | CHA | Tactics, Inspire |
| Streetwise | CHA | Deception, Investigation |
| Performance | CHA | Inspire, Deception |
| Repair | TEC | Engineering, Modding |
| Engineering | TEC | Repair, Modding |
| Computers | TEC | Deduction, Infiltration |
| Scavenge | TEC | Survival, Repair |
| Infiltration | TEC | Stealth, Computers |
| Modding | TEC | Engineering, Repair |

---

## 5. Lineages

*Pages 29 & 172-181.* Every lineage has a **Trait** (applies when its trigger is present) and a **Flaw** (cannot be ignored). Both always apply.

| Lineage (nickname) | Trait | Flaw |
|---|---|---|
| **Baseline Human** | Adaptable: no inherited modifier narrows ordinary options. | No inherent mechanical Flaw beyond that lack of specialization. |
| **Voidborn / Drifter** | Zero-G Native: +1d6 on AGI rolls. | Gravity Fragility: max Grit -2 in standard/heavier gravity; failed STR/Endurance on prolonged planetside exertion may cause fatigue. |
| **Heavyworld / Grav** | Reinforced Frame: when incoming damage would cause a Wound, add 2 Grit vs that damage only. If it prevents the Wound, current Grit becomes 1. | Slow Mass: movement -2 squares; long-distance travel rolls relying on speed/mobility -1d6. |
| **Terraformer / Tender** | Systems Intuition: +1d6 to Repair/Engineering on large-scale life-support, water, atmospheric, agricultural, or terraforming infrastructure. | Rigidity Under Chaos: the first WIL roll in a scene of sudden disorder/collapse -1d6. |
| **Augmented / Spliced** | Interface Compatible: choose one TEC Skill at creation; rolls with it +1d6. | Maintenance Dependent: after Wound 2, TEC actions -1d6 until augmentation is repaired/maintained. |
| **Longevist / Longcount** | Deep Recall: +1d6 on Academics, Investigation, or Esoteric. | Psychological Drift: after failing a WIL roll, social actions -1d6 for the rest of the scene. |

---

## 6. Roles

*Pages 30-31 & 38-39.* A Role is a **method of solving problems** (not a class or restriction). It sets six Proficient Skills and starts at 10 bubbles. The Bubble System tracks how a character actually solves problems, so Roles can shift and stack over play.

| Role | How it solves problems | Proficient Skills |
|---|---|---|
| **Gunman** | Controlled, deliberate ranged violence; threat assessment, positioning, precision. | Firearms, Reflex, Tactics, Discipline, Investigation, Insight |
| **Mechanic** | Infrastructure leverage: repair, technical access, salvage, sabotage, controlled failure. | Repair, Engineering, Computers, Scavenge, Modding, Deduction |
| **Wanderer** | Travel, survival, route knowledge, adaptation outside institutions. | Survival, Tracking, Wrangle/Ride, Medicine, Academics, Esoteric |
| **Speaker** | Narrative control, morale, persuasion, collective action. | Persuasion, Charm, Leadership, Performance, Inspire, Faith |
| **Outlaw** | Avoidance, intrusion, misdirection, escape, illegibility. | Deception, Streetwise, Evasion, Stealth, Infiltration, Drive |
| **Pugilist** | Immediate physical resolution, presence, close control. | Melee, Athletics, Endurance, Intimidation, Resist, Acrobatics |

---

## 7. Character Creation

*Pages 27-36.* Six steps, in order (Role precedes Skill spending).

1. **Identity & Background** - name, appearance, former work, relationships, the line they won't cross. Background is fictional positioning, **not** bonus dice.
2. **Lineage** - record Trait and Flaw (both apply).
3. **Characteristics** - **Point Buy (default):** distribute **72 points** across the six, each starting **6-18** (all 12s spends exactly 72). *Optional Random Roll:* 4d6 per Characteristic, can fall outside 6-18 (less balanced; agree on rerolls first).
4. **Starting Role** - pick one of six. Sets six Proficient Skills, the Bubble Track at **10**, one Established Primary perk, and the character's likely public pattern. All other Role tracks start at 0. **No Secondary Role at creation.**
5. **Train Skills** - set the Role's six Proficient Skills to **6** each, then choose **four additional** Skills eligible for creation spending, then spend **24 Skill Points** among those ten. **No Skill above 12 at creation.** (The four extra choices are permission to spend, not permanent tags.)
6. **Derived Values & Perk** - compute Grit, movement, Reaction, initiative pool, Wound track; choose **one Established Primary perk** from the starting Role.

Finish by answering: *why does this character stay with the Posse when leaving would be easier?*

**Starting equipment:** each Gunslinger begins with **25 SU**, no VC, and their Role's starting package (see §12). All starting gear is Functional; no Flagged gear.

---

## 8. Derived Values

*Pages 34-35.*

| Value | Rule |
|---|---|
| **Maximum Grit** | (STR + WIL) ÷ 3, rounded down. Current Grit starts at max. Apply lineage modifiers after. |
| **Movement** | 6 squares, +2 per full 6 AGI above 12 (AGI 18 → 8; AGI 24 → 10). Then apply lineage/equipment penalties. |
| **Reactions** | 1 at combat start; resets to 1 at the start of each turn (before temporary additions). Unused Reactions do not accumulate. |
| **Initiative** | Roll full AGI pool, **total the face values** (not successes). Record the AGI pool as the initiative pool. |
| **Wounds** | Start at Wound 0. Wound 1 and 2 impose penalties; Wound 3 is Mortal. |
| **Primary Role Track** | Starting Role 10 bubbles (Established band); all others 0. |
| **Starting Perk** | One Established Primary perk. No Secondary perk. |

---

## 9. The Bubble System (Progression)

*Pages 38-46.* Growth is guaranteed; **direction is earned.** Resolved as a fixed **end-of-session** procedure, not during play. Six independent Role Tracks per character.

### End-of-session procedure
1. **Growth:** each active character places **2 Growth Bubbles**, each tied to a meaningful Role expression that session (success not required; failure counts if the method was clear and mattered).
2. **Pattern:** another player nominates one defining moment; if the GM confirms a trigger, add **1 Pattern Bubble** to that Role (max one per session).
3. **Limits:** apply per-Role band caps; redirect overflow (never lost).
4. **Heat:** apply Pattern Heat from concentrated growth (see below).
5. **Skill Points:** 1 per bubble; the bubble reaching 5/10/15/20/25/30 grants **2** total.
6. **Thresholds:** resolve Characteristic awards, Primary/Secondary states, perk slots, mutations.

**Pattern triggers:** Changed the problem · Accepted the cost · Left a mark · Declared identity · Completed the work.

### Resistance bands & allocation limits
Limit is read from the band a Role occupied **before** end-of-session placement. Max **3 total** bubbles per character per session.

| Bubbles | Band | Max placed / session | Advancement exposure |
|---|---|---|---|
| 0-9 | Emergent | 3 | No automatic Pattern Heat. |
| 10-19 | Established | 2 | Placing 2 into this Role in one session → +1 Pattern Heat. |
| 20-29 | Vector | 1 | Every bubble placed → +1 Pattern Heat. |
| 30 | Symbol | 0 (maxed) | Meaningful Symbol expression → +2 Pattern Heat. |

### Skill Points & Characteristic thresholds
- Each bubble = **1 Skill Point** (character-wide pool). Bubble reaching a multiple of 5 = **2**.
- Spend on any Skill already ≥1 point, any Skill adjacent to a trained Skill, or any Proficient Skill of the current Primary/Secondary Role.
- **Career Characteristic Points:** each Role Track independently grants **+3 Characteristic Points** when it reaches **10, 20, and 30** bubbles *during play* (starting bubbles do not count).

### Primary & Secondary Roles
- **Primary** = highest track. A different Role becomes Primary only if it exceeds the current Primary by **≥3** bubbles.
- **Secondary** = highest non-Primary track at **≥5** bubbles. Changes with no margin.
- Third+ Roles keep gaining bubbles/points/mutations but contribute no active perks.

### Perk slots
| Role state & track | Active slot |
|---|---|
| Primary 10+ | Established Primary perk |
| Primary 20+ | Vector Primary perk |
| Primary 30 | Symbol Primary perk |
| Secondary 5+ | Emergent Secondary perk |
| Secondary 15+ | Established Secondary perk |
| Secondary 25+ | Vector Secondary perk |

Max loadout = **3 Primary + 3 Secondary perks** (mutations do not count against this). Unsupported slots go dormant; choices reactivate if the Role regains state.

### Mutations
- Any Role Track reaching **20** → choose one **Minor Mutation** from that Role.
- Same track reaching **30** → choose one **Major Mutation.**
- Mutations are **permanent** regardless of Role state. Minor = once/scene; Major = once/session (only one Minor and one Major may activate per scene/session respectively).

### Expected pace (fastest typical)
Secondary at 5 ≈ 2 sessions · new Role to 10 ≈ 4 · Primary 10→20 ≈ 5 · Vector 20→30 ≈ 10 more · Primary to Symbol ≈ 15 sessions total.

---

## 10. Conflict & Harm (Combat)

*Pages 77-83.* Combat is fast, consequential, and rarely worth it. A healthy Gunslinger is **3 Wounds from dying**, and a gun in public creates Action Heat by definition.

### Procedure
Establish enemy tiers/positions → roll **Initiative** once (full AGI pool, total faces; ties to higher AGI; order holds all combat) → each combatant starts with **1 Reaction** → on a turn take **1 Major + 1 Minor Action** (either order) → incoming actions are opposed by spending a Reaction (or by circumstance if none remain) → resolve Net Successes → apply Grit damage & consequences → check Wounds, Shock, Heat.

### The Exchange (combat outcome bands)
| Net Successes | Outcome |
|---|---|
| -3 or worse | **Catastrophic Failure.** If defender spent a Reaction, they counterattack for Grit damage = the margin. Attacker also takes one failure consequence. |
| -1 to -2 | **Failure.** No effect; defender/GM applies one failure consequence. |
| 0 | **Success with Cost.** Attack lands for **1 Grit**; attacker takes one failure consequence. |
| +1 to +2 | **Success.** Grit damage = Net Successes. |
| +3 or more | **Critical.** Cumulative critical damage (below). |

### Critical damage (combat)
Damage includes every Net Success, and each Net Success **from the 3rd onward** adds bonus damage equal to its critical tier (3rd-5th add +1 each, 6th-8th add +2 each, 9th-11th add +3 each...).

| Net Successes | Grit damage |
|---|---|
| +3 | 4 |
| +6 | 11 |
| +9 | 21 |

### The Failure List
When an outcome makes the attacker take a consequence, the defender/GM picks one (no entry twice in the same exchange):

| Consequence | Effect |
|---|---|
| Position | Attacker Exposed until next turn, loses cover, or is repositioned 1 square. |
| Tempo | Attacker's next action at -1d6. |
| Gear | Attacker's weapon loses 1 Durability or drops one condition state. |
| Opening | Defender may move 1 square, draw, reload, or interact free. |
| Attention | +1 Action Heat if the exchange is public/witnessed/leaves evidence. |

### Actions
| Action | Effect |
|---|---|
| **Attack** (Major) | One deliberate attack or major hostile action. |
| **Move** (Minor) | Move up to your movement. |
| **Sprint** (Major+Minor) | Move up to 2× movement, ignore movement penalties; no attack. |
| **Run and Gun** | Move (Minor) + attack (Major) anywhere along the move, **at -1d6**. |
| **Guard** (Minor) | +1 Reaction until your next turn. |
| **Full Defense** (Major) | +2 Reactions and +1d6 to defensive rolls until next turn; no attack (defensive counters still allowed). |
| **Aim** (Minor) | +1d6 to your next attack this turn. |
| **Take Cover** (Minor) | Cover gives +1d6 to defensive opposition vs ranged while it holds. |
| **Leave Cover** (Minor) | Become Exposed: -1d6 defense vs ranged until next turn. |
| **Interact** (Minor) | Reload, draw, stow, hand off, brief interaction/assist. |

### Reactions
Start with 1, reset to 1 each turn. Guard + Full Defense can reach **4** (1 base + 1 + 2). When none remain, incoming actions are opposed only by circumstance (cover, distance, movement, interference) - no defensive skill roll.
- **Reaction:** spends 1 available Reaction. **Free Reaction:** no spend. **Trigger:** automatic. **Special Reaction:** ability-created, single purpose.

### Numbers & crowds
Mob/group attackers may combine: one lead **+1d6 per extra committed attacker (max +2d6)**; committed attackers forgo their own attacks; it's **one attack** spending one Reaction. Separate attacks exhaust Reactions one by one.

### Range bands
| Band | Definition |
|---|---|
| Close | 0-2 squares. Melee; sidearms no penalty. |
| Medium | 3-10 squares. Most sidearms and all long arms no penalty. |
| Long | 11-30 squares. Long arms no penalty; sidearms -1d6. |
| Extreme | 31+. Marksman platforms while braced; others -1d6 per band beyond rating. |

### Weapons
A weapon is **dice, not damage.** Damage comes from Net Successes. Exact modifiers/ranges/Capacity/traits are per-item (see §12).

### Grit & Wounds
Max Grit = (STR + WIL) ÷ 3 rounded down. When incoming Grit damage **≥ current Grit**, suffer **1 Wound**; Grit resets to the new (reduced) max and excess is ignored. An ordinary attack inflicts at most 1 Wound. Each Wound reduces max Grit by **25% of the unwounded max** (rounded down) - e.g., 12 → 9 → 6.

| Wound | Effect |
|---|---|
| Wound 1 | -1d6 to physical actions using STR or AGI. |
| Wound 2 | -1d6 to all actions (so STR/AGI physical actions are at -2d6). |
| Wound 3 | Mortal: out of combat and dying. |

### Shock
On suffering a Wound, note the triggering attack's Net Successes. Roll the wounded character's **full WIL pool alone** (no Skill). If successes < the triggering Net Successes, the Shock Check **fails**: attacker chooses one Shock result (prone, disarmed, forced reposition, or loss of **all** remaining Reactions).

A Shock result is **immediate and resolves at once**. It is not a lasting "Shocked" condition (v1.1 clarification).

### Dropped & Disoriented
Some abilities, nonlethal attacks, and consequences **Drop** a character. Roll **1d6**: they are out of the conflict for that many rounds, fall prone, and cannot move, act, spend Reactions, or contribute a defensive pool. They remain targetable and are opposed only by circumstance. At the start of their turn after the final round they return, prone, with Grit/Wounds/conditions unchanged. **Being Dropped does not make a character Mortal.**

### Death & stabilization
Wound 3 = Mortal, dying. In the field an **Advanced Medkit** allows one stabilization attempt (opposed):
- **Treating:** INT or WIL + Medicine + gear.
- **The Wound:** 2d6 + 1d6 per Wound level (Wound 3 = 5d6).

| Result | Effect |
|---|---|
| Catastrophic Failure | Kit spent; Wound worsens; character dies end of round unless a facility/ability intervenes; no further field attempt. |
| Failure | Kit spent; needs a second kit. Mortal character rolls WIL vs 1d6 each round while unconscious; losing = permanent death. |
| Success with Cost | Stabilized + one complication (permanent injury, gear loss, extended recovery). |
| Success | Stabilized; cannot act until properly treated at a settlement. |
| Critical Success | Stabilized cleanly; kit remains usable; may stay conscious to speak/direct transport. |

Standard Medkit treats Wound 1-2 the same way, but success only reduces penalties for the scene. Only Wound 3 carries permanent removal on failure.

### Armor
Reduces Grit damage (does not add defensive dice). Minimum **1 Grit** through ordinary armor. Each reduced hit spends **1 Durability**; at 0, armor drops a condition state and Durability refills. Worn gear normally -1d6 when actively used (passive armor protection continues). Exact profiles per-item (§12).

### Gear under fire
Four condition states: **Functional / Worn / Damaged / Broken.** Worn = -1d6 when used; Damaged = unusable until repaired; Broken = needs specialized repair/parts.

### Heat from violence
A public/witnessed/evidenced Wound = **+1 Action Heat** (local). Visible/restricted weapons, property damage, etc. add more. Pattern Heat is handled separately.

---

## 11. Heat, Pressure & Consequence

*Pages 84-95.* Four separate ledgers, kept distinct: **Heat** (attention), **Evidence** (what can be proven), **Pressure** (a local problem worsening), **Debt/Ledger** (obligation).

### The two axes of Heat
- **Scope:** Local (one named place) or Regional (the whole named region).
- **Source:** **Action Heat** (a specific, identifiable act) or **Pattern Heat** (a recognized method/identity/repetition).

Cross them: a place holds Local Action + Local Pattern Heat; its region holds Regional Action + Regional Pattern Heat. **Only Regional Action + Regional Pattern determine the region's Heat band.**

### Action Heat (common causes)
| Cause | Typical Action Heat |
|---|---|
| Public/evidenced Wound | +1 per witnessed/recorded Wound |
| Restricted weapon/equipment (visible) | +1 |
| Traceable intrusion/theft/sabotage | +1 |
| Important property/infrastructure damage | +1 (+2 if Critical/region-wide) |
| Public instability/symbolic challenge | +1 (+2 if region-wide) |
| Personal reroll | +2 to current region (regardless of result) |

Count independent **causes**, not dice. Action Heat measures **legibility, not morality.**

### Pattern Heat
From who the character has become. Sources: 2 bubbles into an Established Role (+1), each Vector bubble (+1), meaningful Symbol expression (+2). **Pattern Heat cannot be reduced, redirected, disguised, or cooled** unless an ability explicitly names Pattern Heat.

### Propagation (Local → Regional)
Assign Heat **locally first**. It propagates when at least one additional location/system/authority starts responding to the same connected incident/pattern. Add each newly propagated point **once** to the matching Regional subtotal (leave the local copy for traceability).

### Heat bands (Regional Total)
| Total | Band | Regional posture |
|---|---|---|
| 0-4 | Dormant | Events stay local; no standing response. |
| 5-9 | Warm | Rumors, caution, higher prices, informal checks, local inquiry. |
| 10-14 | Hot | Organized searches, checkpoints, travel restrictions, active investigations. |
| 15-19 | Critical | Movement/accounts/infrastructure monitored; assets frozen; **natural cooling stops.** |
| 20+ | Intervention | Direct external authority (Consensus/CIA/IEM); objective shifts to terminating propagation risk. |

The **first** time a region crosses upward into Warm/Hot/Critical/Intervention, advance one relevant **Pressure Track** by 1.

### Cooling & mitigation
- **Natural cooling:** at end of a full session where the Posse is entirely **absent** from a place (and creates no new connection), reduce that place's Local Action Heat by 1. Regional Action Heat -1 only if absent from the whole region. **Stops at Regional Total 5**, and never while Critical/Intervention. **Pattern Heat never cools.**
- **Active mitigation:** an action aimed at the *cause* of attention removes 1 Action Heat (each critical improvement may remove one more, max 3). Critical/Intervention regions need a major destabilizer/concession/ability.
- Only **one** reduction effect applies to a single scene's Action Heat (use the largest); a redirection may combine, but a point can't be both removed and redirected.

### Evidence & identification (optional GM aid)
Evidence controls **accuracy**, not concern. States: **Trace/rumor → Ordinary link → Secured.** Identity: **Unattributed → Suspected → Confirmed.** An ordinary link may grant +1d6 when directly relevant and is what `Clean Exit` removes.

### Pressure Tracks
A named, specific local problem worsening (not "the region is unstable"). Write name, length, visible signs, and filled outcome.

| Segments | Scale |
|---|---|
| 4 | Immediate instability (resolves within a job/scene). |
| 6 | Serious local problem (shapes an arc). |
| 8 | Major regional crisis (several communities/routes). |
| 10 | Imminent collapse (redefines the campaign map). |

**Advance +1 when:** a consequence directly worsens it; the Posse knowingly leaves the cause worse and time passes; a Ledger token activates delayed fallout; the region first crosses into a higher Heat band; or an ability advances it. A Catastrophic Failure may advance one track by 2 (or two connected tracks by 1). **Mitigate** by changing the cause (a success removes 1 segment; crits up to 3). When a track **fills**, its stated outcome occurs and the track is closed/replaced by the new problem.

### Consequences (by result)
| Result | Scale |
|---|---|
| Success with Cost | One limited but meaningful cost (never retract the success). |
| Failure | One serious consequence tied to stakes/approach. |
| Catastrophic Failure | One severe or two linked serious consequences. |

**Families:** Exposure · Position · Time · Resources · Gear · Harm & strain · Relationship & obligation · Pressure · Control & information. Ordinary NPC social rolls never dictate what a PC believes or chooses.

### Debt Tokens & the Ledger
- **Debt Tokens** (shared Posse pool, **max 5**): earned by protecting another at cost, keeping an obligation, preventing harm via the harder course, or repaying fallout. One act = at most one token. Spend rules in §2.
- **The Ledger** (GM pool, **max 5**): every spent Debt Token moves here. GM spends a Ledger token (causal, announced, proportional) to: advance a relevant Pressure Track by 1; activate a creditor/obligation; reveal delayed evidence/fallout; introduce a related NPC complication; or make an established consequence arrive at the worst moment. A Ledger token cannot negate a success, change a die, invent an unrelated enemy, add non-causal Heat, or inflict an unforeshadowed Wound.


## 12. Gear & Commerce

*Pages 96-110.* Chapter 8 is the sole authority for weapon/armor stats.

### Condition & repair
Four states: **Functional / Worn / Damaged / Broken.** Worn = -1d6 when actively used; Damaged = unusable; Broken = specialized repair.

| Repair (TEC + Repair/Modding) | Opposition | Requires | Time |
|---|---|---|---|
| Worn → Functional | Managed 2d6 | Basic toolkit | 10 min |
| Damaged → Worn | Regulated 3d6 | Proper toolkit, materials, safe workspace | ~1 hour |
| Broken → Damaged | Critical 4d6+ | Specialized parts, workshop | Several hours+ |

Repair improves one state on Success; a Critical repair may halve time, preserve parts, or restore full armor Durability.

### Currency
Prices in **SU** (Scrap Units). **1 VC = 10 SU** nominal; street exchange returns ~6-8 SU/VC. Reference sums: 5 SU (a day of survival) · 25 (medkit/toolkit) · 100 (sidearm) · 500 (serious armor/rifle) · 2,000 (vehicle/heavy weapon) · 10,000 (a business/hauler).

### Availability & markets
**Availability:** Common (pay) · Scarce (must be found) · Controlled (needs credentials; creates a record) · Flagged (modeled by Engine/CIA; needs a black-market scene + creates an evidence link).
**Market types:** Open, Standard, Regulated, Starved (modify how availability applies and prices ±25-100%).
**Sale value:** Functional 50% · Worn 30% · Damaged 10% · Broken ~5% of list.

### Load
Ready (no penalty) · Burdened (-1d6 to movement/travel) · Cargo (cannot be carried while fighting/traveling; needs a mount/vehicle).

### Weapon rules & Capacity
A normal attack spends **1 Capacity**; reload restores full Capacity with a **Minor Action** (Slow Reload/Cumbersome = Major). At 0 Capacity, cannot fire.

**Traits:** Single-Shot · Slow Reload · Cumbersome (two hands + braced; no Run and Gun) · Burst (spend 2 Cap for +1d6, 1/round) · Suppressive (spend 2 Cap; roll Firearms vs highest WIL of up to 3 targets; no damage) · Concealable · Loud · Restricted · Silent · Area · Mounted.

### Ammunition
| Type | Price | Avail. |
|---|---|---|
| Common reload | 5 SU | Common |
| Heavy reload | 25 SU | Scarce |
| Support belt/drum | 40 SU | Controlled |
| Charge cell | 30 SU | Scarce |
| Grenade load | 100 SU | Flagged |

### Sidearms
| Name | Dice | Range | Cap | Price / Avail. | Traits |
|---|---|---|---|---|---|
| Hold-Out Pistol | +0 | Close | 4 | 20 / Common | Concealable. |
| Compact Pistol | +0 | Close | 6 | 35 / Common | Concealable. |
| Service Pistol | +1d6 | Medium | 6 | 90 / Common | Reliable; suppressor-compatible. |
| Heavy Revolver | +1d6 | Medium | 5 | 110 / Common | Loud, Slow Reload; +1d6 Intimidation when drawn; can't suppress. |
| Suppressed Sidearm | +1d6 | Close | 6 | 180 / Scarce | Silent; 1/scene reduce firing-from-stealth Heat by 1. |
| Dueling Pistol | +2d6 | Medium | 1 | 250 / Scarce | Single-Shot; +1d6 if Aim taken immediately before. |

### Long arms
| Name | Dice | Range | Cap | Price / Avail. | Traits |
|---|---|---|---|---|---|
| Hunting Rifle | +1d6 | Long | 6 | 150 / Common | Reliable; suppressor mount. |
| Bolt-Action Carbine | +2d6 | Long | 5 | 320 / Common | Single-Shot. |
| Semi-Auto Rifle | +2d6 | Long | 6 | 600 / Scarce | Loud, Burst; Restricted in many settlements. |
| Designated Marksman Rifle | +3d6 | Extreme | 4 | 700 / Controlled | Single-Shot, Cumbersome; +1d6 Aiming braced. |
| Scattergun | +2d6 | Close | 5 | 260 / Common | Slow Reload; +0 at Medium; none at Long+. |
| Compact SMG | +1d6 | Close | 6 | 450 / Controlled | Burst, Suppressive, Loud, Restricted; folds to Concealable. |

### Heavy & crew-served
Public use normally creates ≥2 Action Heat before other traits.
| Name | Dice | Range | Cap | Price / Avail. | Traits |
|---|---|---|---|---|---|
| Support Autogun | +2d6 | Medium | 8 | 1,600 / Controlled | Cumbersome, Burst, Suppressive, Slow Reload. |
| Anti-Material Rifle | +3d6 | Extreme | 3 | 2,400 / Flagged | Cumbersome, Single-Shot, Slow Reload, Loud; ignore 1d6 cover; vs light vehicle armor. |
| Grenade Launcher | +2d6 | Medium | 4 | 2,000 / Flagged | Cumbersome, Slow Reload, Area, Loud; 3x3; ≥3 Heat. |
| Weaponized Plasma Cutter | +2d6 | Close | 6 | 900 / Controlled | Cumbersome; ignores armor; +2 Heat vs infrastructure. |
| Crew-Served Turret | +3d6 | Long | 8 | 3,500 / Flagged | Mounted, Suppressive, Slow Reload; needs 2nd operator; immobile. |
| Salvaged Rail Lance | +4d6 | Extreme | 3 | 6,000 / Flagged | Cumbersome, Single-Shot, Slow Reload, Loud; ignores cover + light vehicle armor; ≥3 Heat. |

### Melee
| Name | Dice | Price / Avail. | Traits |
|---|---|---|---|
| Combat Knife | +0 | 5 / Common | Concealable; suitable for Takedowns. |
| Folding Knife | +0 | 3 / Common | Concealable; not for Takedowns. |
| Heavy Blade | +1d6 | 60 / Common | One/two-handed; lethal Takedowns. |
| Shock Baton | +1d6 | 220 / Controlled | Non-lethal; on Wound test WIL or Disoriented; unconscious Takedowns. |
| Reinforced Gauntlets | +0 | 45 / Common | Modify unarmed strikes; reduce hand-injury vs armored. |
| Pry Tool / Work Maul | +0 | 15 / Common | Proper equipment for forced entry/demolition/improvised melee. |
| Monowire Garrote | +2d6 takedown / +0 aware | 300 / Flagged | Concealable, Silent, Takedown; ignores ordinary neck armor; -1d6 vs aware target. |

**Takedowns:** target must be unaware + Close. Declare outcome (kill/unconscious/restrain/silence). Reduce opposition by tier: **Tier 1 -2d6, Tier 2 -1d6, Tier 3 none.** Success resolves the declared credible outcome regardless of tier.

### Armor
| Name | Protection | Dur. | Price / Avail. | Traits |
|---|---|---|---|---|
| Reinforced Civilian Jacket | -1 Grit | 2 | 50 / Common | Passes visual inspection; no move penalty. |
| Ballistic Weave Undersuit | -1 Grit | 2 | 150 / Scarce | Undetectable without physical search. |
| Reinforced Duster | -1 Grit | 3 | 120 / Common | Conceals a sidearm; no move penalty. |
| Trauma Plate Vest | -2 Grit | 3 | 400 / Scarce | -1 square; visible. |
| Combat Hardsuit | -2 Grit | 6 | 1,800 / Flagged | Sealed vs hostile atmosphere/dust/brief vacuum; -2 squares. |
| Partial Exo-Frame | -1 Grit | 4 | 2,500 / Flagged | +1d6 STR rolls; negate 1 Shock Check/combat; -2 squares. |

Armor reduces Grit damage (min 1). Each reduced hit spends 1 Durability; at 0 the armor drops a condition state and Durability refills. 10 min maintenance restores lost Durability if condition hasn't dropped.

### Tools & technical (selected)
| Item | Bonus / Access | Price | Avail. |
|---|---|---|---|
| Basic Field Toolkit | Required for Worn repairs | 25 | Common |
| Modular Tool Rig | +1d6 Repair/Engineering; Damaged repairs | 350 | Scarce |
| Diagnostic Scanner | +1d6 Deduction/Computers vs machines | 280 | Scarce |
| Emergency Patching Kit | +1d6 vs active failure (1 use) | 60 | Common |
| Bypass Tools | +1d6 Infiltration | 300 | Controlled |
| Infiltration Rig | +1d6 Stealth vs electronic observation | 300 | Controlled |
| Salvage Pack | 1 unit repair materials (Damaged/improvised) | 40 | Common |
| Signal Jammer | Blocks comms/scanners 10 sq; ~1 Heat/scene | 500 | Flagged |
| Grapple Rig | Vertical movement, STR 20 load | 80 | Common |
| Breaching Charge | +3d6 Engineering; destroys doors; +2 Heat (1 use) | 400 | Flagged |

### Medical & consumables (selected)
| Item | Effect | Price / Avail. |
|---|---|---|
| Standard Medkit | +1d6 Medicine treating Wound 1-2 (1 use) | 25 / Common |
| Advanced Medkit | +2d6 Medicine; required for field Wound-3 stabilization | 250 / Controlled |
| Combat Stimulant | Restore 2 Grit + ignore first Wound penalty on one action (2 doses) | 120 / Controlled |
| Adrenaline Flush | Restore Grit to Wound-adjusted max; -1d6 WIL after (1 use) | 150 / Controlled |
| Trauma Stimulant | Restore 1d6 Grit (1 use) | 75 / Scarce |
| Coagulant Spray | Restore 1 Grit (2 uses, Interact) | 15 / Common |
| Pain Suppressant | Ignore Wound penalties one scene (masking Mortal harm risky) | 20 / Common |
| Anti-Toxin | Negate one poison/contamination | 40 / Scarce |

### Documents, field, survival, illegal gear
The catalog also includes **field/document gear** (falsified caravan papers, forged credentials, communicators, terrain maps, restraints, void suits), **survival gear** (survival kits +1d6/+2d6, water filtration, radsuit liner, thermal weave cloak, beacons, rations), and **illegal/black-market gear** (Ghost Kit +2d6 Stealth, Hollow Credentials, Black-Market Medkit +2d6 stabilizes Wound 3, Untraceable Sidearm, Signal Ghost, CIA Intercept Decoder, Enforcement Override Chip) - each with typical acquisition Action Heat. See rulebook pp. 105-107 for full tables.

### Equipment modifications
Ordinary gear supports **1** mod (premium/modular supports 2). Install: TEC + Modding + component + tools. **Weapon mods:** Suppressor (Silent), Optic (+1d6 Aim at Long/Extreme), Expanded Feed (+2 Cap, max 8), Reinforced Action, Concealed Frame (Concealable, -1 Cap), Bracing Stock, Alternate Feed. **Armor mods:** Environmental Seals, Concealed Plates, Reinforced Joints (-1 move penalty), Medical Monitor, Equipment Harness, Signal-Dampening Layer.

### Starting Role packages
Each Gunslinger begins with **25 SU**, no VC, all-Functional gear:
- **Gunman:** Service Pistol, Bolt-Action Carbine, Reinforced Duster, Combat Knife, Basic Field Toolkit, Falsified Caravan Papers, 3 days food/water.
- **Mechanic:** Modular Tool Rig, Diagnostic Scanner, 2 Salvage Packs, Compact Pistol, Emergency Patching Kit, Encrypted Schematic Chip, 3 days food/water.
- **Wanderer:** Drifter Pack, Hunting Rifle, Standard Survival Kit, Regional Terrain Maps, Combat Knife, Mixed Trade Goods, 5 days food/water.
- **Speaker:** Reinforced Civilian Jacket, Hold-Out Pistol, Negotiation Files, Encrypted Communicator, Forged Credentials, Legal Stimulant Tabs, 3 days food/water.
- **Outlaw:** Suppressed Sidearm, Compact SMG, Infiltration Rig, Bypass Tools, Safe House Key, Burner Credentials (pair), 3 days food/water.
- **Pugilist:** Reinforced Gauntlets, Heavy Revolver, Trauma Plate Vest, Combat Stimulants (2), Loaded Work Belt (Work Maul, Folding Knife, restraints, first-aid), Reputation Token, 3 days food/water.


## 13. Vehicles, Mounts & Pursuit

*Pages 112-126.* Machines use **Hull + condition** (Drive); living mounts use **Grit + Wounds** (Wrangle/Ride).

### Vehicle values
Speed (squares/Move) · Handling (Drive modifier) · Mass (Light/Medium/Heavy/Massive) · Hull · Armor (reduces Hull damage, can reach 0) · Seats · Cargo (Loads) · Hardpoints · Modules · Range (travel legs per fuel load) · Traits.

**Mass → Ram value:** Light 1 · Medium 2 · Heavy 3 · Massive 4.

### In-conflict quick procedure
1. Vehicles use the driver's initiative and normal action/Reaction economy.
2. Attacks target the vehicle, an occupant, or a subsystem; driver spends a Reaction to defend with **Drive**.
3. Armor reduces Hull damage; when damage = current Hull, drop one condition state and reset Hull.
4. **Pursuit:** declare Close / Escape / Hold Range / Maneuver, spend driver's Major Action; compare Drive successes (margin 1-2 = intent; 3+ = shift two bands or add a stunt).
5. At Close: board, ram, or sideswipe. Beyond Extreme, an escaping vehicle breaks contact.
6. Track Range by legs; repairs/modules need real time, tools, parts, workspace.

**Crashes:** opposition scales with speed (Managed 2d6 slow → Critical 5d6+ extreme). Vehicle drops one condition state; unsecured occupants oppose with Evasion/Athletics/Endurance (secured +1d6). Occupant results range from no harm to 5 Grit / 1 Wound + severe consequence.

### Vehicle profiles
| Vehicle | Spd | Hand. | Mass | Hull | Armor | Range | Seats | Cargo | Hardpoints | Modules | Price / Avail. |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Stripped Dirt Runner | 9 | +1d6 | Light | 7 | 0 | 3 | 1 | 0 | None | 0 | 700 / Scarce |
| Sand Bike | 10 | +1d6 | Light | 8 | 0 | 4 | 1 | 0 | None | 0 | 1,400 / Scarce |
| Utility Runabout | 8 | +0 | Medium | 10 | 1 | 5 | 4 | 2 | 1 Light | 1 | 2,800 / Scarce |
| Skiff | 12 | +1d6 | Medium | 8 | 0 | 4 | 3 | 1 | 1 Light | 0 | 6,500 / Controlled |
| Sand Crawler | 6 | +0 | Heavy | 14 | 2 | 8 | 8 | 6 | 2 Light/1 Heavy | 2 | 9,000 / Controlled |
| Salvage Rig | 5 | -1d6 | Heavy | 16 | 2 | 7 | 6 | 8 | 1 Light | 3 (Workshop+Crane) | 11,000 / Controlled |
| Armored Transit Crawler | 5 | -1d6 | Heavy | 18 | 3 | 6 | 10 | 2 | 2 Light/1 Heavy | 2 | 14,000 / Controlled |
| Caravan Hauler | 4 | -1d6 | Massive | 20 | 3 | 10 | 12+ | 12 | 2 Heavy | 5 (Quarters/Water/Workshop) | 20,000 / Controlled |

**Machine mounts:** Utility Walker (Speed 6, Hull 8, Armor 1, 1,200 SU); Pack Walker (Speed 5, Hull 10, Armor 1, Cargo 4, 1,600 SU).

### Living mount profiles
| Mount | Grade | Grit | Wounds | Speed | Handling | Carry | Endurance | Price / Avail. |
|---|---|---|---|---|---|---|---|---|
| Kilnback | Pack beast | 10 | 1 | 4 | +0 | 2 cargo / 2 riders | 6 legs | 250 / Common |
| Dry Courser | Riding beast | 8 | 2 | 8 | +1d6 | 1 rider + kit | 4 legs | 400 / Scarce |
| Trained War Courser | War mount | 10 | 3 | 8 | +1d6 | 1 rider + kit | 4 legs | 1,200 / Controlled |

Mount grade sets removal threshold (1/2/3 Wounds). Rider uses mount's Speed, keeps their own actions; moving + attacking = Run and Gun. War mounts may make a 3d6 natural attack when directed (Major Action) and ignore the first panic trigger per scene.

### Operational range & modules
Each ordinary leg consumes 1 Range; severe conditions consume +1. Restore 1 Range ≈ 10/20/40/80 SU (Light/Medium/Heavy/Massive). **Modules** (install: TEC + Engineering vs Regulated 3d6, 4-8h): Workshop Bay, Expanded Tanks (+2 Range), Water Reclamation, Passenger Quarters, Cargo Rack (+2 Cargo), Medical Station, Signal Masking, Reinforced Armor (+1 Armor, -1 Speed), Tow Rig, Salvage Crane, Drone Rack, Concealed Compartment, Light Hardpoint Conversion.

A public pursuit normally creates **1 Action Heat** for the scene when witnessed. Character creation grants no universal Posse vehicle - starting transport is set by the campaign premise.

## 14. Opposition & NPCs

*Pages 149-159.* Most NPCs need only final pools, tier durability, gear, a motive, and a breaking point - **not** full character sheets. Build the objective before the attack pool.

### Fast NPC profile fields
Identity · Tier · Immediate intent · Final pools · Initiative · Grit & Wounds · Movement & Reaction · Gear · Trick · Leverage · Breaking point.

### The three tiers
**Tier pools are final** - do not re-add Characteristic/Skill/weapon dice.

| Tier | Final pool ladder | Init | Grit | Removed after | Detail |
|---|---|---|---|---|---|
| **Tier 1** | competent 3d6 / ordinary 2d6 / poor 1d6 | 2d6 | 8 | 1 Wound | A few pools, one strength, one weakness, a breaking point. |
| **Tier 2** | signature 5d6 / competent 4d6 / ordinary 3d6 / weak 2d6 | 3d6 | 8 | 2 Wounds | Several pools, meaningful gear, one signature trick. |
| **Tier 3** | ~5d6 signature, 4d6 support, 3d6 broad, 2d6 weak (no cap) | 3d6-4d6 | 8-12 | Full 3-Wound structure | Named Gunslinger-level; perks, relationships, optional mutations. |

- **Initiative individual** for every NPC (never one group roll). Each has 1 Reaction, refreshed on its own turn.
- Tier 1 leaves the conflict at 1 Wound (removal = killed/unconscious/fleeing/surrendering/etc.). Tier 2's first Wound applies Wound-1 penalties; second removes them. Tier 3 uses full Chapter 6 rules.
- Machines behaving like equipment use **Hull + condition** instead of Grit/Wounds.

### Breaking points & responses
Groups commonly break when the first member is Wounded, half are removed, the leader falls, the objective becomes impossible, an escape closes, or the Posse shows overwhelming force. Responses: Retreat · Surrender · Negotiate · Abandon the objective · Change sides · Desperate escalation.

### Signature tricks (Tier 2 gets one; Tier 3 several)
Gunman: **Return Fire** (Reaction: after defending a ranged attack, attack at -1d6), **Pinning Shot**. Mechanic: **Field Patch** (restore 3 Grit/Hull), **Jam the System**. Wanderer: **Cutoff Route**, **Sure Footing**. Speaker: **Call for Terms**, **Rally** (3 allies ignore next morale trigger, +1d6). Outlaw: **Slip Away**, **Dirty Setup**. Pugilist: **Body Check** (damage or move 2 sq + prone), **Hold Fast**. Leader: **Protect the Principal**. Machine: **Lock-On**. Creature: **Pack Opening**. General: **Reinforcement Signal**.

### Ready profiles (templates)

**Tier 1** (all Grit 8, Move 6, Reaction 1 unless noted):
| NPC | Init | Def | Pools | Gear |
|---|---|---|---|---|
| Settlement Guard | 2d6 | 2d6 | Shoot 3, Observe 3, Command 2, Melee 2 | Service pistol; jacket (Prot 1). |
| Dry Raider | 2d6 | 2d6 | Shoot 3, Drive/Ride 3, Threaten 2, Track 2 | Rifle/pistol; scarf armor (Prot 1). |
| Caravan Hand | 2d6 | 2d6 | Drive/Ride 3, Load/Repair 3, Shoot 2, Negotiate 2 | Compact pistol; tools; papers. |
| Scrapper Runner | 3d6 | 3d6 | Scavenge 3, Stealth 3, Climb 3, Shoot 2 | Hold-out pistol; grapple rig. Move 8. |
| Local Fixer | 2d6 | 1d6 | Streetwise 3, Persuade 3, Deceive 3, Investigate 2 | Communicator; concealed hold-out. |
| Roadside Worker | 2d6 | 2d6 | Labor/Endure 3, Repair 2, Talk 2, Fight 1 | Work tools; improvised weapon. |

**Tier 2** (Grit 8, Reaction 1 unless noted):
| NPC | Init | Def | Pools | Gear / Trick |
|---|---|---|---|---|
| Veteran Deputy | 3d6 | 4d6 | Shoot 5, Command 4, Investigate 4, Melee 3 | Semi-auto rifle; trauma vest. **Return Fire.** |
| Outlaw Hunter | 3d6 | 4d6 | Track 5, Shoot 4, Stealth 4, Insight 3 | Carbine; duster; sensor tags. **Cutoff Route.** |
| Caravan Outrider | 4d6 | 4d6 | Drive/Ride 5, Shoot 4, Scout 4, Survival 3 | Pistol/carbine; mount/vehicle. **Sure Footing.** |
| Field Mechanic | 2d6 | 3d6 | Repair 5, Engineering 4, Computers 4, Shoot 3 | Tool rig; scanner. **Field Patch.** |
| Faction Agitator | 3d6 | 2d6 | Persuade 5, Leadership 4, Insight 4, Deceive 3 | Amplifier; concealed sidearm. **Rally/Call for Terms.** |
| Settlement Enforcer | 3d6 | 4d6 | Melee 5, Endure 4, Intimidate 4, Shoot 3 | Shock baton; vest. **Body Check.** |

**Tier 3 examples:**
- **Named Duelist:** Init 4d6, Grit 10, Def 5d6, Move 8. Shoot 6d6, Reflex 5d6, Read Opponent 4d6, Ride 4d6, Negotiate 3d6. Dueling + service pistol; duster. Abilities: Too Slow, Nerve, Sidearm.
- **Systems Operator:** Init 3d6, Grit 9, Def 4d6. Engineering 5d6, Computers 5d6, Deception 4d6, Shoot 4d6, Insight 3d6. Suppressed sidearm; bypass tools; jammer; weave undersuit. Abilities: System Read, Backdoor, Deadman, Slip Away.

**Creatures & machines:**
- **Dust Stalker** (Tier 1 creature): Init 3d6, Grit 8, Def 3d6, Move 8. Pounce/Track/Hide 3d6. Low profile; flees after a Wound.
- **Plateback Predator** (Tier 2 creature): Init 2d6, Grit 10, Def 3d6, 2 Wounds. Charge 5d6, Bite 4d6. Natural Prot 1. **Body Check.**
- **Maintained Labor Frame** (Tier 1): Init 2d6, Grit 8, Def 2d6. Lift/Repair 3d6. Reinforced shell (Prot 1).
- **Security Drone** (Tier 2 machine): Init 3d6, Hull 8, Armor 1, Def 4d6, Move 8. Shoot 5d6, Scan 4d6. **Lock-On.** Uses machine condition rules.

Dead Orbit Decay uses **no Challenge Ratings.** Rough read: ~1 Tier 1 attacker per Gunslinger is manageable; 1.5 per is dangerous; 2x is potentially lethal; a Tier 3 is often challenging alone. The most important lethality source is **more hostile attacks than available Reactions.**


## 15. The Signature Loadout (Perks & Mutations)

*Pages 48-76.* Each Role has a **Primary line** (Established/Vector/Symbol, 2 choices each), a **Secondary line** (Emergent/Established/Vector, 2 choices each), and **Mutations** (2 Minor at Vector-20, 2 Major at Symbol-30). Slots unlock per the Bubble System (§9).

**Loadout schedule:** Secondary 5 → Emergent · Primary 10 → Established · Secondary 15 → Established · any Role 20 → Minor Mutation · Primary 20 → Vector · Secondary 25 → Vector · any Role 30 → Major Mutation · Primary 30 → Symbol.

**Global perk rules:** perk bonuses stack to max **+2d6** on a roll (mutations exempt); a perk cannot trigger itself; max one extra attack from perks per turn; perk Heat reduction is Action Heat only.
**Global mutation rules:** Minor = once/scene, Major = once/session; only **one** Minor per scene and **one** Major per session may activate regardless of how many are owned.

Below, each entry is tagged by tier band: **EMERGENT/ESTABLISHED/VECTOR** (Secondary or Primary), **SYMBOL** (Primary), **MINOR/MAJOR** (Mutations).

### Gunman  (16 perks/mutations)
- **EMERGENT Brass Discipline**: Once per scene, reroll one die in a Firearms pool and keep the new result. This is not a full reroll and creates no reroll Heat.
- **EMERGENT Hard Cover**: When you take Full Defense while benefiting from cover, increase that cover's circumstance opposition by +1d6 until the beginning of your next turn. If no physical cover is available, Full Defense creates 1d6 circumstance opposition against the first ranged attack made against you before your next turn.
- **ESTABLISHED Controlled Pairs**: Once per round, when a Firearms attack succeeds by +2 or more, immediately make a second attack against the same target or another target adjacent to it if your weapon contains enough ammo. The second attack uses only Characteristic dice, generates no additional Action Heat, and cannot trigger Controlled Pairs again.
- **ESTABLISHED Sidearm**: You always retain or can produce a functional concealed sidearm unless completely stripped and searched. Reaction, once per scene: when you are disarmed or a hostile enters Close range, draw the sidearm and make an immediate Firearms attack.
- **ESTABLISHED Steady Aim**: Once per round, if you have not moved during your turn, you may Aim without spending a Minor Action. You must fire before moving to retain the benefit.
- **ESTABLISHED Too Slow**: You may move your full movement and make a Firearms attack during the same turn without suffering the Run and Gun penalty. Once per scene, when you move at least half your movement before firing, add +1d6 to that attack.
- **VECTOR Covering Fire**: Once per scene, spend a Major Action and choose up to two allies who can see or hear you. Each chosen ally may immediately move up to half their movement without triggering Reactions. Until the beginning of your next turn, each chosen ally gains +1d6 on defensive rolls against ranged attacks. If an ally has no Reaction available, Covering Fire instead provides 1d6 circumstance opposition against the next ranged attack targeting that ally.
- **VECTOR Enfilade**: Once per scene, spend a Major Action to establish controlled fire across a visible line, doorway, gap, or approach. Roll Firearms once and retain the result until the beginning of your next turn. Each hostile who crosses or openly fires through that area opposes the retained result with Evasion. On a failure: their movement stops at the edge of the controlled area, and they suffer Grit damage based on Net Successes. A hostile can be affected only once by each use of Enfilade. Enfilade can affect no more than three hostiles during one use.
- **VECTOR Nerve**: Reaction, once per scene After an attack against you has been rolled but before damage is applied, make an immediate Firearms attack against the attacker with +1d6. Resolve your attack normally. If your attack succeeds, reduce the triggering attack's Net Successes by 2, to a minimum of zero.
- **VECTOR Warning Shot**: Once per scene, make a Firearms roll against the highest WIL among a visible group. The shot is not intended to inflict damage. On a success: Tier 1 opponents must back away, lower their weapons, or seek cover Tier 2 opponents lose their Reaction and act at -1d6 on their next aggressive action Tier 3 opponents lose their Reaction on a failed resistance roll On a success with cost, the group hesitates and acts at -1d6 on its next action but does not withdraw.
- **SYMBOL No Second Volley**: Once per session, after succeeding on a Firearms attack, every Tier 1 hostile who witnessed the attack must test WIL against your Firearms result. Those who fail must retreat, surrender, or otherwise remove themselves from the immediate exchange. Those who succeed remain but lose their Reaction until their next turn. Tier 2 opponents only leave on critical success. On a partial or full success, they lose their Reaction and act at -1d6 on their next aggressive action if they fail. Tier 3 opponents are never automatically removed, but act at -1d6 on their next aggressive action or -2d6 on a critical.
- **SYMBOL The Last Word**: Free Reaction, once per session When a visible hostile declares a significant action, interrupt before it is rolled and make a Firearms attack against them with +2d6. On a success, choose one: Inflict normal Grit damage Disarm the target Knock the target prone The target may then resolve the declared action at -2d6. If the target was disarmed and the declared action required the weapon or item they lost, the action cannot be completed.
- **MINOR Fixed Sight**: Once per scene, make one Firearms attack that ignores: range penalties, visibility penalties, movement penalties, and ordinary cover. After rolling, change one die in the attack pool to a 6.
- **MINOR Steady Pulse**: Trigger, once per scene When violence begins or a hostile action is declared, immediately take one Major Action before that action resolves. This does not cost your next turn.
- **MAJOR Overclocked Nerves**: Once per session, take two complete turns during the same round. Each turn provides its normal Major and Minor Action. Your normal Reaction economy continues to apply. Each turn refreshes your base Reaction in the normal way. Any extra Reactions created by Guard or Full Defense last according to their normal duration and do not duplicate themselves merely because you gain another turn.
- **MAJOR The Aim**: Once per session, choose one physically possible Firearms attack. It resolves without a roll at +6 Net Successes. The attack ignores: ordinary cover, range penalties, environmental interference, armor, and physical damage reduction. It may inflict up to two Wounds. A Tier 1 target is removed from the conflict. You must possess a weapon physically capable of making the attack.

### Mechanic  (16 perks/mutations)
- **EMERGENT Scavenger's Eye**: Once per scene, name one ordinary component, tool, consumable, or material that could plausibly exist in the environment. It is present, though worn, depleted, or inconveniently located. Using it removes a missing-equipment penalty or grants +1d6 to one appropriate roll.
- **EMERGENT Steady Hands**: You do not roll Repair or Engineering at disadvantage because of: improvised tools, unstable footing, poor weather, or ordinary time pressure. Once per scene, ignore one additional penalty die caused by the physical conditions surrounding the work.
- **ESTABLISHED Field Fix**: Once per scene, raise one piece of gear by one condition state for the remainder of the scene. The first roll made using that gear gains +1d6. At the end of the scene, it returns to its previous condition unless properly repaired.
- **ESTABLISHED Jury Rig**: Once per scene, make one broken, depleted, or unavailable piece of ordinary equipment functional for a single use without rolling. Afterward, it becomes Broken and cannot be used again until properly repaired. Jury Rig cannot recreate unique components or restore an entire Critical installation.
- **ESTABLISHED Read the Machine**: Once per scene, spend a Major Action or time studying a device, vehicle, or installation. Ask two questions about its current state, function, or vulnerabilities. Until the scene ends, every Posse member gains +1d6 when operating, bypassing, repairing, or disabling that specific target.
- **ESTABLISHED System Read**: Once per scene, when first examining a machine, vehicle, device, or installation, ask the Gamemaster one question about: function, weakness, access, condition, or immediate danger. The answer is truthful based on observable information. Reduce the system's opposition by 1d6 on your next roll against it during the scene.
- **VECTOR Backdoor**: Once per session, treat one Critical system as Regulated for a single access roll. On a success, the access remains valid for the remainder of the scene and extends to directly connected functions. New actions inside the system may still require rolls. The intrusion may be logged.
- **VECTOR Cascade**: Once per scene, when you sabotage, overload, or disable a system by +2 or more, choose one directly connected subsystem. That subsystem becomes unavailable until someone spends an action and succeeds on an appropriate repair or control roll. On a critical success, it remains unavailable until properly repaired outside the immediate exchange.
- **VECTOR Deadman**: Once per scene, prepare a trap or failsafe in an accessible device, route, container, vehicle, or system. Only one Deadman may be active at a time. Roll Engineering when the trap is installed. Ordinary access is normally opposed by a Simple 1d6 System pool. Secured, monitored, or actively resisting targets use their appropriate opposition. Retain the Net Successes. Choose one trigger and one effect: Block or seal a route Disable a Managed or lower system Inflict Grit damage equal to the retained Net Successes against one target, with a minimum of 1 damage on a success with cost Destroy one unattended ordinary object Send an alert containing specified information On a failure, the trap is not armed and the Gamemaster applies the normal consequence. Once armed, the chosen effect resolves without another roll when triggered.
- **VECTOR Overclock**: Once per scene, reduce a device, weapon, or vehicle by one condition state to add +2d6 to a single roll made with or through it. The condition loss occurs after the roll. If the roll is catastrophic, the item becomes Broken regardless of its previous condition.
- **SYMBOL Ghost in the Line**: Once per session, while interacting with: infrastructure you previously accessed, repaired, sabotaged, or meaningfully studied, or a system built from an architecture or model you have previously worked with, declare that part of your old knowledge or work remains inside it. Reveal one hidden access point, maintenance route, dormant credential, or stored command. Use it to complete one significant access action without a roll. For the remainder of the scene, gain +1d6 on rolls against that infrastructure. The system knows the access was deliberate even if it cannot prove who created it.
- **SYMBOL Root**: Once per session, after succeeding against a Regulated or Critical installation, establish Root access for the remainder of the scene. The system cannot lock you out. All Posse rolls against that installation gain +1d6. Once before the scene ends, convert one failed roll against it into a success with cost. Root grants leverage over the installation. It does not force every connected system to obey without further action.
- **MINOR Contact Interface**: Once per scene, touch a machine or system and perform one physically possible operation without a roll. Against Simple, Managed, or Regulated systems, the operation succeeds. Against a Critical installation, this may control one subsystem rather than the entire installation. The operation is logged.
- **MINOR Live Current**: Free Reaction, once per scene When a powered device or system within Close range activates, interrupt it. Choose one: Cancel the activation Redirect it toward another physically legal target Force it to discharge or cycle immediately Shut it down until the end of the current exchange No roll is required. You suffer no ordinary electrical harm from the activation.
- **MAJOR Field Sense**: Once per session, for one scene: Simple and Managed systems obey without opposition Regulated systems offer no opposition to ordinary operations You may perform one significant action against a Critical subsystem without a roll Field Sense does not grant omnipotent control of an entire Critical installation.
- **MAJOR Understudy**: Once per session, restore one destroyed, depleted, or otherwise unusable: machine, vehicle, weapon, or installation for the remainder of the scene. It operates despite missing fuel, charge, parts, or ordinary structural failure. At the end of the scene, it permanently fails and cannot be restored by ordinary repair. You may instead use Understudy on a functioning machine. It ignores fuel, charge, condition, and operating limits for the scene, then permanently fails afterward.

### Wanderer  (16 perks/mutations)
- **EMERGENT Light Load**: You ignore ordinary movement penalties from environmental terrain. Once per scene: one adjacent ally moving with you may ignore those penalties for one movement, and you may ignore one environmental penalty die on an Athletics, Acrobatics, Evasion, Survival, or movement-related roll.
- **EMERGENT Read the Weather**: Once per scene while exposed to the environment, ask what significant environmental change is coming next and approximately when it will arrive. You and one ally gain +1d6 on the first roll made to prepare for, resist, or exploit that change.
- **ESTABLISHED Forage**: While traveling through wild or marginal terrain, the Posse can obtain basic food, water, and shelter whenever those resources could plausibly exist. Once per travel leg, cancel one ordinary supply depletion or provide enough basic provisions to stabilize the Posse until the next location.
- **ESTABLISHED Ghost Trail**: Once per session, after the Posse leaves a location or completes a travel leg, declare that you erased the trail. Existing tracking attempts fail and cannot resume until pursuers obtain a new direct clue. Reduce Action Heat caused solely by the Posse's passage through that route by 1.
- **ESTABLISHED Known Country**: In any region you have previously visited, you know: one viable exit route, one concealed position, and one local contact. Each is real but not necessarily safe or free. Once per scene, when you make meaningful use of one of these resources, add +1d6 to the related roll.
- **ESTABLISHED Sense the Turn**: Once per scene, when a hidden threat, ambush, unstable environment, or sudden danger is about to emerge, the Gamemaster must warn you immediately before it resolves. You and one ally may each: move up to half movement, or gain +1d6 to the first defense against the danger.
- **VECTOR Guide**: Once per scene, when an ally directly follows your instructions during travel, pursuit, tracking, or an environmental challenge, they may use your complete Survival or Tracking pool in place of their own. You share any consequence produced by the roll. Once per session, extend this benefit to every member of the Posse during one group test.
- **VECTOR Old Debts**: Once per session, in any settled place, name someone who owes the road, your reputation, or your prior work a debt. They provide one: temporary shelter, functional ordinary vehicle or mounts, supplies for the Posse, silence concerning your presence, or introduction to someone normally inaccessible. The aid lasts long enough to solve the immediate problem. When it ends, the debt is paid.
- **VECTOR Pathless**: Once per session, guide the Posse between two locations in the same or adjacent regions by an unmapped route. The journey bypasses one: checkpoint, settlement, patrol, or ordinary travel encounter. It creates no Action Heat from being observed in transit. Time, supplies, and genuine environmental hazards still matter.
- **VECTOR Vanish**: Once per scene, after entering terrain, rubble, crowds, weather, or another environment capable of concealing movement, break contact without a roll. Enemies lose your current position and must locate you again before directly targeting or pursuing you. Vanish affects only you unless another ability allows allies to follow.
- **SYMBOL Deep Country**: Once per session, lead the Posse through terrain the Engine models poorly for one scene or travel leg. During that period: environmental and telemetry opposition pools are reduced by 2d6, Action Heat caused by travel or ordinary observation is reduced by 2, every Posse member gains +1d6 to Survival, Tracking, and navigation. The terrain remains dangerous. It is simply dangerous in ways the Engine cannot predict.
- **SYMBOL The Reach Remembers You**: Once per session, when the Posse is being pursued, road communities, caravans, travelers, and hidden stops protect your passage. The pursuit loses the trail, and the Posse reaches a plausible nearby: refuge, concealed route, caravan stop, or friendly shelter. You may also establish a false trail toward one adjacent route or settlement. This does not remove Heat already generated by the pursuit.
- **MINOR Long Wind**: Once per scene, you and characters following your lead: move twice normal movement, ignore difficult terrain, do not trigger movement Reactions, and ignore ordinary fatigue for the movement. This may cross one dangerous segment or escape an ordinary pursuit without a roll.
- **MINOR Weathered Hide**: Once per scene, name one specific environmental threat. You ignore that threat's damage, penalties, forced movement, and immediate incapacitation for the remainder of the scene. Allies within Close range ignore the threat's immediate effect when the Mutation activates and gain +2d6 to resist that specific threat for the remainder of the scene. This protection does not apply to other environmental dangers present.
- **MAJOR Compass Blood**: Once per session, name a reachable objective. The Gamemaster reveals: the safest viable route, the approximate time required, and the first significant danger along it. The Posse makes no ordinary navigation rolls and may bypass one major: obstacle, checkpoint, pursuit, or environmental hazard. Inside an active scene, Compass Blood may instead reveal: the safest immediate escape, the least-defended approach to an objective, and the first danger along that route.
- **MAJOR The Land Provides**: Once per session, declare that one urgent mundane resource exists within reach in sufficient quantity to solve the immediate problem. Examples include: water, shelter, fuel, medicine, salvage, transportation, tools, ammunition, or a temporary route. The resource must be physically plausible for the region and cannot be a unique artifact.

### Speaker  (16 perks/mutations)
- **EMERGENT Plant the Seed**: Once per scene, when you fail a Persuasion roll: the target remains neutral instead of becoming hostile, and reveals what evidence, concession, payment, or circumstance could change their mind.
- **EMERGENT Unreadable**: Once per scene, when an NPC initiates an attempt to read, deceive, interrogate, or socially pressure you, gain +2d6 to the appropriate Insight, Resist, Discipline, or Deception opposition. If the action would normally reveal information without a roll, you may require the NPC to roll instead. Physical evidence and direct observation remain valid.
- **ESTABLISHED Good Name**: In a community you have meaningfully helped, ordinary social doors open: audience, shelter, information, minor supplies, or routine access. The first social roll made there each scene gains +1d6.
- **ESTABLISHED Pull**: Once per scene, when an NPC is about to take a hostile or uncooperative action, interrupt with Persuasion or Insight against WIL. On a success, they must delay the action and either: choose something less hostile, or spend their Major Action reconsidering. On a success with cost, they proceed at -1d6. On a failure, the action proceeds and the NPC understands that you attempted to influence them.
- **ESTABLISHED Smooth It Over**: Once per scene, when a confrontation is about to become violent, roll Persuasion against the highest WIL present. On a success, violence pauses until: someone creates a new provocation, or a hostile party deliberately re-engages. The next allied social action gains +1d6. On a success with cost, the pause lasts one exchange.
- **ESTABLISHED The Version That Sticks**: Once per session, after a scene you witnessed, declare the account that begins circulating. One faction, settlement group, or organization takes that account as its starting understanding until confronted with direct evidence. Gain +1d6 on the first social roll made with someone who believes the account.
- **VECTOR Discredit**: Once per session, after one meaningful exchange presenting evidence, contradictions, or testimony, name one target and one specific subject. For the remainder of the session: the target's claims on that subject carry no ordinary institutional weight, related social rolls suffer -2d6. Direct evidence and unrelated authority remain valid.
- **VECTOR Groundswell**: Once per session, address a gathered public and turn it toward your position for the remainder of the scene. Choose one: The crowd provides physical cover The crowd creates noise and confusion The crowd blocks or delays opposition The crowd performs one coordinated nonviolent task Allied social actions gain +1d6 When the scene ends, advance one relevant local Pressure Track by one segment.
- **VECTOR Name and Shame**: Once per session, publicly attach a truthful accusation to a Tier 2 or Tier 3 NPC. Roll Persuasion, Leadership, or Performance against WIL. On a success, the target suffers -2d6 when: exercising authority against you, or publicly defending themselves from the accusation, until they answer it publicly. On a success with cost, the penalty is -1d6 and lasts for the scene. The accusation must be substantially true.
- **VECTOR Turn the Room**: Once per scene, roll Persuasion or Leadership against the hardest holdout in a group. On a success, the group shifts one step: hostile to neutral, neutral to sympathetic, sympathetic to helpful. On a critical success, the group provides one concrete form of aid.
- **SYMBOL Figurehead**: Once per session, declare yourself the visible voice of a cause relevant to the people present. Every ally who can hear you may immediately take one Minor Action. For the remainder of the scene: allies and sympathetic NPCs gain +1d6 when acting directly for the cause, they ignore the first morale or fear effect imposed on them. One Tier 1 neutral group may join, protect, or assist. A Tier 2 group may do so if its leader fails WIL against your Leadership.
- **SYMBOL The Story That Won't Die**: Once per session, when a truthful account would be suppressed, discredited, or erased, declare that it survives. It reaches one relevant faction or settlement group, remains credible for the remainder of the session, and creates one immediate opening: A safe audience with an authority Temporary shelter or protection Access to a normally restricted public space Delay of an organized response Refusal to cooperate with one named opponent Evidence may eventually reverse the story but cannot prevent the opening from existing now.
- **MINOR Carrying Voice**: Once per scene, speak one simple immediate direction that everyone who can hear you understands. Tier 1 opponents obey for one exchange unless doing so is obviously suicidal. Tier 2 and Tier 3 targets may resist with WIL.
- **MINOR Read the Tell**: Once per scene, after observing or speaking with a character, ask two questions: What do they want most right now? What are they afraid will happen? What are they concealing? What leverage would move them? Are they lying about the subject at hand? The Gamemaster answers truthfully. On the immediate follow-up social roll, change one die to a 6.
- **MAJOR The Face They Trust**: Once per session, for one scene, a crowd, organization, security force, or faction treats you as a legitimate authority. Tier 1 members obey ordinary commands, protect you, or carry out routine instructions. A Tier 2 leader must accept one reasonable instruction or lose the immediate support of their subordinates. A Tier 3 leader may resist, but cannot simply dismiss your legitimacy without producing evidence or accepting a significant social consequence.
- **MAJOR Wildfire**: Once per session, establish a regional narrative: accusation, warning, promise, interpretation, or call to action. By the end of the session it becomes the prevailing public version in the affected region and produces one concrete factional or popular response. Wildfire may create a regional movement, panic, refusal, mobilization, boycott, shelter network, or other broad response consistent with the declaration.

### Outlaw  (16 perks/mutations)
- **EMERGENT Blend**: In a crowd or busy public space: pursuit and observation against you suffer -1d6, you do not roll to maintain ordinary concealment. Once per scene, one adjacent ally may share the effect.
- **EMERGENT Throwaway**: Once per session, when incriminating equipment, credentials, or documents are used against you, declare that they are: false, stolen, planted, or otherwise not reliable proof. The claim is provisionally accepted without a roll. The accuser must obtain new evidence or conduct a meaningful investigation. The declaration must remain plausible.
- **ESTABLISHED Back Way**: After spending at least one minute inside a built space, you know one secondary exit. Once per scene, you and one ally may use it to leave without triggering movement Reactions. Immediate pursuit suffers -1d6.
- **ESTABLISHED Borrowed Time**: Once per session, when you would be cornered, captured, or positively identified, declare that you prepared an exit. You leave the immediate scene and reach plausible nearby temporary safety. The Gamemaster chooses one significant cost: abandoned gear, evidence, money, a contact, an objective, Borrowed Time extracts only you unless another effect says otherwise.
- **ESTABLISHED Clean Exit**: Once per session, after a scene, reduce the Action Heat generated by that scene by 2. Also remove one ordinary evidence link connecting the Posse to the event. Clean Exit does not affect Pattern Heat or evidence already secured by a Tier 3 witness or authority.
- **ESTABLISHED Light Fingers**: Once per scene, take or plant one small unattended and reachable object without a roll. If it is held, watched, secured, or actively protected, make the appropriate roll with +2d6.
- **VECTOR Cut and Run**: Reaction, once per scene When targeted at Close range, surrounded, or engaged in melee, move up to your full movement toward cover or an exit. This movement triggers no Reactions. The attacker may reacquire you or choose another legal target.
- **VECTOR Fence**: Once per session, convert questionable goods into one useful resource of comparable value or scale: clean currency, supplies, restricted access, transportation, information, or a significant favor. Ordinary provenance is removed. Fence may reduce Action Heat caused solely by possession of the goods by 1. Items tied to an active investigation or highly restricted market may require a contact, concession, or additional scene.
- **VECTOR Nobody's Face**: Once per session, choose one NPC, security group, or faction that should be able to recognize you. For the remainder of the scene they cannot confirm your identity. Recognition, pursuit, and identification rolls against you suffer -2d6. They may still react to what you do in the present scene.
- **VECTOR Wrong Address**: Once per session, redirect up to 3 Action Heat from one scene toward a plausible alternate explanation connected to: a cover identity, false route, planted evidence, or prior preparation. The alternate explanation gains that Heat. Wrong Address cannot frame an unrelated person without a fictional connection. Pattern Heat remains.
- **SYMBOL Nine Lives**: Once per session, reduce one final consequence by one level. Examples: A Mortal Wound (Wound 3) instead leaves you at Wound 2; apply Wound 2's normal penalties from Chapter 6, including -1d6 to all actions. Capture becomes escape with a major loss Confirmed identity becomes strong suspicion Entrapment becomes a narrow route to nearby cover The Gamemaster chooses an appropriate cost or surviving evidence. Nine Lives does not erase the events that created the consequence.
- **SYMBOL The Legend Has No Face**: Once per session, after leaving a scene: reduce its Action Heat by 3, witnesses and ordinary records cannot positively identify you, future identification from surviving evidence suffers -2d6. Physical evidence and Pattern Heat remain.
- **MINOR Cat's Landing**: Free Reaction, once per scene When you: fall, collide with something, suffer forced movement, lose your footing, or would be harmed by a movement-related consequence, cancel the harm and forced position. Immediately move up to your normal movement to a legal position. Cat's Landing does not cancel ordinary capture, identification, or restraint.
- **MINOR Second Skin**: Once per scene, bypass one physical: barrier, restraint, lock, security layer, or controlled passage without a roll and without leaving ordinary evidence. This works through Regulated security. The bypass remains unnoticed until you act, reveal yourself, or the system is meaningfully inspected.
- **MAJOR Blind Spot**: Once per session, for one scene, you fall outside ordinary attention. Until you make a harmful attack or deliberately draw attention: people overlook you, cameras fail to track you, guards fail to retain your position, pursuit loses you, and no Stealth rolls are required for ordinary movement through observed space. Blind Spot does not make you intangible.
- **MAJOR Ledger Gap**: Once per session, institutional records, automated searches, telemetry, and ordinary databases fail to match you for the remainder of the session. Choose one additional benefit: remove up to 5 Action Heat, or cancel one active institutional search. Pattern Heat remains.

### Pugilist  (16 perks/mutations)
- **EMERGENT Footwork**: Disengaging from melee costs only a Minor Action and triggers no Reaction. Once per scene, gain an additional half movement when disengaging.
- **EMERGENT Shake It Off**: Once per combat, when you suffer a Wound, delay the normal reduction to maximum Grit until the end of the scene. Wound penalties still apply. Your next physical action gains +1d6.
- **ESTABLISHED Grip**: Once per scene, after succeeding on a melee attack, establish a grapple without a second roll. While grappled, the target cannot: move freely, use two-handed weapons, or use ordinary ranged weapons. Escaping requires a Major Action and a successful STR-based contest. You may release the grapple at any time.
- **ESTABLISHED Hard to Drop**: Each Wound reduces your maximum Grit by half the normal amount, rounded up, with a minimum reduction of 1. Gain +1d6 on Shock Checks. For a character with 12 maximum Grit, the normal 3-point reduction becomes 2: 12 to 10 after the first Wound and 10 to 8 after the second.
- **ESTABLISHED Presence**: Once per scene at the beginning of a confrontation, roll Intimidation against the highest WIL among Tier 1 opponents within Close range who can see you. Those who fail: act at disadvantage on their first action, and lose initiative priority against you. A Tier 2 opponent who fails loses their Reaction until their first turn. A Tier 3 opponent is affected only if directly targeted by the roll. Public use may create Action Heat.
- **ESTABLISHED Structural**: Whenever you inflict a Wound with a melee attack, choose one Shocked condition and apply it automatically. The target then makes the normal Shock Check. A failed Shock Check applies a second, different Shocked condition. If you achieve a critical melee success without inflicting a Wound, apply one Shocked condition anyway.
- **VECTOR Break It**: Once per scene, target one: weapon, shield, worn device, restraint, armor component, or held object with a melee attack at +1d6. On a success, disable it or lower its condition instead of dealing normal damage. On a critical success, destroy it if physically reasonable. Critical or unique equipment may require more than one successful use.
- **VECTOR Bull Rush**: Once per scene, move your full movement through hostile reach and roll Athletics against the highest defense encountered. On a success: Tier 1 opponents are knocked prone or pushed aside, end adjacent to one Tier 2 or Tier 3 target, push that target a short distance or remove their Reaction. On a critical success, also inflict Grit damage equal to Net Successes.
- **VECTOR Immovable**: While conscious and not voluntarily moving: gain +1d6 against forced movement, grapples, and attempts to pass through your space, Tier 1 opponents cannot move through your reach, Tier 2 and Tier 3 opponents must defeat your STR-based pool to force passage. Vehicles, structural collapse, Mutations, and Wounds may still move you.
- **VECTOR Overrun**: Once per round, when a melee attack: inflicts a Wound, Drops a target, or removes a Tier 1 opponent from the conflict, move into the space they occupied and immediately attack another hostile within melee range at -1d6. The additional attack cannot trigger Overrun again.
- **SYMBOL Nothing Left Standing**: Once per session, roll Melee or Intimidation against the highest defense among hostiles within Close range. On a success: every Tier 1 hostile is knocked prone, disarmed, driven back, or forced into cover, Tier 2 hostiles become Exposed and lose their Reactions until the beginning of your next turn, Tier 3 hostiles lose their Reaction on a failed resistance roll. You may also destroy one piece of ordinary cover or create one breach within reach.
- **SYMBOL The Wall**: Once per session, choose up to two allies within Close range at the beginning of a round. Until the beginning of your next turn: you gain two Special Intercept Reactions, each Intercept may redirect one attack from a protected ally to you, you gain +2d6 when defending an intercepted attack, Tier 1 opponents cannot force-move the protected allies while you remain between them and the threat. The first Wound caused by an intercepted attack is delayed until the end of your next turn. The injury is real and takes effect at that time.
- **MINOR Dense Frame**: Free Reaction, once per scene Ignore all: Grit damage, Wounds, forced movement, and Shock from one source.
- **MINOR Iron Jaw**: Trigger, once per scene When you suffer a Wound: do not make a Shock Check, ignore that Wound's penalties until the scene ends, immediately take one Major Action. The Wound and its reduction to maximum Grit remain.
- **MAJOR Breaking Point**: Once per session, make one melee attack that resolves without a roll at +6 Net Successes. The attack ignores armor and physical damage reduction. Choose one: inflict up to two Wounds on one target, remove all Tier 1 opponents within immediate melee reach, or destroy a physically reachable ordinary barrier, support, or structure. The effect must remain physically possible for the character's position and the object being struck.
- **MAJOR Won't Stop**: Trigger, once per session Activate Won't Stop when: you suffer your second Wound, or physical harm would Drop you, render you unconscious, make you Mortal, or otherwise remove you from the scene. Until the scene ends: remain conscious and able to act, further physical damage cannot remove you from the scene, ignore Wound penalties, automatically pass Shock Checks. You cannot recover Grit or be stabilized while Won't Stop is active. Capture, restraint, burial, or physical destruction may still prevent action. When the scene ends, all delayed consequences take effect and you become Dropped or Mortal as appropriate.

## 16. Character Sheet Data Model

A suggested schema for a VTT character record, derived from the systems above.

```
Character
  identity: { name, appearance, background, connection, reason_to_stay }
  lineage: { name, trait, flaw }               # both always apply
  characteristics: { INT, WIL, STR, AGI, CHA, TEC }   # exact score 0-24; dice = floor(score/6)
  skills: { <skill>: points }                  # 36 skills; dice = floor(points/6); <6 = untrained (disadvantage)
  role_tracks: { gunman, mechanic, wanderer, speaker, outlaw, pugilist }  # bubbles 0-30
  primary_role / secondary_role                # derived from tracks (see §9)
  derived:
    grit_max: floor((STR+WIL)/3) + lineage_mods
    grit_current
    movement: 6 + 2*floor((AGI-12)/6 for AGI>12) - penalties
    reactions_base: 1
    initiative_pool: AGI dice                    # roll = sum of faces
    wound: 0..3
  perks: { primary: [...up to 3], secondary: [...up to 3] }   # by supported slots
  mutations: [ {role, tier: minor|major, name} ]              # permanent
  gear: [ {
    name, category, condition: F|W|D|B, bonus?,
    ammo?, ammoMax?,        # weapons: rounds loaded / capacity (Fire 1, Burst/Suppressive 2)
    usesRemaining?,         # supplies: charges left (rations, doses)
    armorDur?, armorDurMax?,# armor: absorb 1 hit spends 1; at 0 drops a condition state and refills
  } ]
  activeEffects: [ {        # primed roll buffs from used items
    source, bonus,          # e.g. +1 die
    chars: [WIL|INT|...],   # which governing Characteristics it applies to
    consumeOnUse,           # true = spent by next matching roll; false = scene-long
  } ]
  currency: { SU, VC }
  pools:                                         # shared, Posse-level
    debt_tokens: 0..5

Region (campaign state)
  heat: { local_action, local_pattern, regional_action, regional_pattern }
  heat_band: derived(regional_action + regional_pattern)   # Dormant/Warm/Hot/Critical/Intervention
  pressure_tracks: [ { name, length: 4|6|8|10, filled: n, outcome } ]
  evidence: [ { what, event, implicates, state: trace|link|secured } ]
  ledger: 0..5                                   # GM-held

NPC
  identity, tier: 1|2|3, intent
  final_pools: { <label>: dice }                 # already include gear/training
  initiative, grit_or_hull, wounds, movement, reactions
  gear[], trick?, leverage, breaking_point
```

### Dice roller reference
- Pool = Σ Characteristic dice + Σ Skill dice + circumstance/gear/perk modifiers (min 0d6).
- Per die: `1-3 → 0, 4-5 → 1, 6 → 2`. **Successes = Σ.**
- Advantage/disadvantage: roll the whole pool twice; keep more/fewer successes.
- Net = acting successes − opposition successes. Map to the outcome band (noncombat §2, combat §10).
- Initiative is the exception: **sum the face values** of the AGI pool.

### Key formulas
- **Grit max** = `floor((STR + WIL) / 3)`
- **Wound penalty to max Grit** = `floor(unwounded_max * 0.25)` per Wound
- **Movement** = `6 + 2 * floor((AGI - 12) / 6)` for AGI > 12, then penalties
- **Combat critical damage** at +N Net (N≥3): base N + cumulative tier bonuses (3rd-5th +1 each, 6th-8th +2, 9th-11th +3...). Quick: +3→4, +6→11, +9→21.
- **Characteristic → dice** = `floor(score / 6)`; **Skill → dice** = `floor(points / 6)` (0 if <6).

### Firing weapons & primed effects
- **Fire modes:** melee weapons **Strike** (0 ammo). Ranged weapons **Fire** (1 round). A **Burst**-trait weapon adds **Burst** (2 rounds, **+1d6**), available only with ≥2 rounds loaded. Firing rolls the attack pool (Characteristic + weapon skill + weapon dice + mode bonus) and spends the mode's rounds.
- **Primed effects:** using a buff consumable parses its bonus text into an active effect (e.g. "+1d6 to one WIL-based roll" → +1 die on WIL rolls). It applies to the next matching roll and, if single-use, clears once spent; "for one scene" makes it persist until cleared. `physical` → STR+AGI, `mental` → INT+WIL.

---

*Compiled from the Dead Orbit Decay Core Rulebook. This reference covers the mechanical systems; the setting chapters (Welcome to the Reach, Lineages lore, The Helios Reach, Powers of the Reach, The Dry, Atlas of the Dry, Kestrel Oasis) and GM guidance (Running Dead Orbit Decay, Settlements & Campaign State, Travelling the Dry) remain in the rulebook and `lore.md` for narrative content.*

---

## 17. Travelling the Dry

*Pages 127-137.* Travel is resolved in **Legs**, not one journey roll. A leg completes unless something meaningfully resists it (then use the Golden Loop).

### Route → Legs
Count **Standard Spans** (intervals between adjacent route nodes), then convert by route type.

**Spans by map distance:** within one location = 0 · adjacent node = 1 · substantial part of a region = 2 · most of a region = 3 · edge-to-edge of a region = 4 · each further full region = +4.

| Route type | Legs | Meaning |
|---|---|---|
| Maintained | 1 per span | Direct, serviced, legible. |
| Caravan | 1 per span | Used but unreliable support. |
| Abandoned | spans × 1.5 (round up) | Broken infrastructure, detours. |
| Open Wilds | spans × 2 | No intended stops. |
| Anomalous | spans × 2 | Wilds calc; navigation may add legs. |

**Legs per travel day:** on foot/heavy/slow = 1 · ordinary mounts/vehicles = 2 · fast vehicle on clear terrain = 3 · severe/hostile/anomalous = ~1 regardless of Speed. *Careful pace:* -1 leg/day (min 1), +1d6 first hazard-detection roll. *Forced pace:* +1 leg, then Endurance/strain tests.

### The Leg procedure
1. Confirm route type, conditions, pace, who is prepared.
2. Roll **Route Risk** (or choose a fiction-demanded challenge).
3. If a challenge occurs, generate/choose from the D66 table.
4. Resolve only the uncertain, consequential resistance via the Golden Loop.
5. **Spend 1 vehicle Range and 1 mount supply per completed leg;** apply time/consequences.
6. Reach the endpoint, an altered position, or a discovery.
7. Continue, enter the location, or make a Field Camp.

### Route Risk (per leg)
| Route | Challenge occurs on 1d6 |
|---|---|
| Maintained | 1 |
| Caravan | 1-2 |
| Abandoned | 1-3 |
| Open Wilds | 1-4 |
| Anomalous | always (no roll) |

A Hot/Critical region, active search, or travel-affecting Pressure widens the range by 1 (max 1-5). Only one ordinary random challenge per leg.

### General Challenge Generator (D66)
Roll two d6 in order: first die = family, second = prompt. The result is a **situation**, not an automatic Skill check.

| Roll | Family | Challenge |
|---|---|---|
| 11 | Environment | A weather front arrives earlier/faster/stronger than expected. |
| 12 | Environment | Temperature, air pressure, or atmospheric stability shifts sharply. |
| 13 | Environment | Dust/ash/salt/static/glare degrades sight, signals, instruments. |
| 14 | Environment | The ground shifts, collapses, floods, fractures, or becomes unsafe. |
| 15 | Environment | Exposure threatens gear, cargo, mounts, or an injured traveler. |
| 16 | Environment | Roll the region table; make it an environmental hazard. |
| 21 | Navigation | A route marker is missing, altered, duplicated, or false. |
| 22 | Navigation | The route divides: slower safe line vs faster dangerous line. |
| 23 | Navigation | Map, telemetry, and terrain disagree about the Posse's position. |
| 24 | Navigation | An obstruction forces a detour (+1 leg unless overcome). |
| 25 | Navigation | Tracks/signals suggest pursuit, bait, or an unlisted route. |
| 26 | Navigation | Roll the region table; distort/complicate navigation. |
| 31 | Infrastructure | A service point/well/charger/station is dry, dead, locked, or occupied. |
| 32 | Infrastructure | A bridge/pylon/rail/roadway/lift has partially failed. |
| 33 | Infrastructure | An automated system/toll/gate refuses passage or demands proof. |
| 34 | Infrastructure | A failing system can be repaired/bypassed/stripped before it worsens. |
| 35 | Infrastructure | Useful infrastructure/salvage present, but reaching it is hazardous. |
| 36 | Infrastructure | Roll the region table; express through local infrastructure. |
| 41 | People | Stranded travelers need help, trade, transport, care, or silence. |
| 42 | People | A patrol/inspection/toll crew wants identification or compliance. |
| 43 | People | A rival caravan/claimant competes for passage, shelter, salvage, water. |
| 44 | People | Refugees/pilgrims/workers move through the route under pressure. |
| 45 | People | Raiders/armed scouts/handled predators/hostile claimants test the Posse. |
| 46 | People | Roll the region table; define local customs, fears, or motives. |
| 51 | Resource | Fuel/water/feed/medicine is leaking, spoiled, or short. |
| 52 | Resource | Cargo shifts, overload becomes dangerous, a burden must be redistributed. |
| 53 | Resource | A vehicle/mount/traveler develops a repair/treatment/rest need. |
| 54 | Resource | A cache/salvage field is available but claimed, unstable, or hard to recover. |
| 55 | Resource | Resupply/service appears at a cost in currency, time, labor, or obligation. |
| 56 | Resource | Roll the region table; make its result a scarce/valuable resource. |
| 61 | Discovery | An abandoned camp/wreck preserves evidence of an unresolved event. |
| 62 | Discovery | A hidden route/shortcut/protected camp becomes visible. |
| 63 | Discovery | A sealed machine/facility/buried installation can be approached or ignored. |
| 64 | Discovery | Signs of an unlisted settlement, mobile camp, or concealed traffic. |
| 65 | Discovery | Roll the region table; treat the result as a discovery. |
| 66 | Discovery | Roll Hidden & Disputed Places, or reveal a major unknown anomaly. |

### Resources & delay
| Resource | Spent when |
|---|---|
| Vehicle Range | 1 per completed leg (+1 for severe terrain/tow/overload/pursuit). |
| Mount supply | 1 feed+water per mount per leg (unless foraged). |
| Personal provisions | 1 day per traveler at the end of each travel day, regardless of legs. |
| Delay | A full day waiting/repairing/hiding spends provisions + mount supply. |

A traveler ending a day without provisions becomes **Fatigued** (STR/WIL -1d6, no Grit rest; then Endurance/Survival vs Regulated 3d6 each day or take a Wound). A vehicle at 0 Range may be pushed one extra leg (drops one condition state + guaranteed mechanical challenge; a Damaged vehicle cannot be pushed).

---

## 18. Running the Game (GM)

*Pages 138-148.* Prepare **problems, not plots.** Present a place under pressure, ask what the Posse does, resolve honest resistance, continue from what changed.

### The one-page situation
Immediate need · Why now · Without intervention · Interested parties (2-4) · What each wants · Assets & limits · Place & route · Pressure (one 4/6-segment track if already worsening) · Heat & evidence · Reward · Opening decision.

**Prepare** what is happening / what each party wants / what each can risk / what worsens with time / what several approaches could affect / likely costs. **Do not pre-decide** which clue comes first, who is correct, which faction to support, which scene is next, which Skill solves it, or whether the Posse succeeds.

### Minimum useful notes
| Subject | Notes |
|---|---|
| NPC | Want, fear, leverage, limit, one visible behavior. |
| Faction | Goal, assets, method, limit, cheapest next move. |
| Settlement | Essential function, dependent resource, internal division, failure state. |
| Route/installation | What it provides, who depends on it, who controls access, failure effect. |

### Missions & contracts
| Mission frame | Central question |
|---|---|
| Contract work | What is purchased, who defines completion, which costs are excluded? |
| Settlement crisis | What function is failing, who is hit first, who benefits from failure? |
| Escort/caravan | What must arrive, what route, who wants it delayed/taxed/stopped? |
| Investigation | What happened, what evidence survived, who can act on the truth? |
| Retrieval | Who claims the target, and what changed since it was lost? |
| Arbitration | What can each side accept, and what happens with no agreement? |
| Exploration | What is unknown, what makes reaching it costly, who cares once found? |
| Player objective | What does the Posse want badly enough to spend on? |

### Reward scale (starting points, mostly in survival value)
| Contract scale | Typical total | Common additions |
|---|---|---|
| Small local work | 50-150 SU | Days of food/water, fuel, lodging, ammo, a basic repair. |
| Serious settlement work | 200-600 SU | Scarce parts, medicine, workshop access, credentials, a contact, Local Heat mitigation. |
| Regional operation | 800-2,500 SU | Vehicle service, weaponry, route rights, controlled access, faction backing, salvage share. |
| Campaign-defining | 3,000+ SU or a major asset | Ownership, water/production rights, transport, office, settlement authority, alliance. |

State which expenses are covered; a fee is not profit if the Posse must buy its own water/fuel/ammo/repairs.

### Running a scene / choosing resistance
Frame place-people-problem-danger → ask what the Posse does (intent + approach before Skill) → decide if anything uncertain+consequential resists → declare opposition and the consequence at risk → resolve, protecting the outcome band → move every system that changed → continue.

| Source of resistance | Use |
|---|---|
| A person actively resisting | Their Characteristic+Skill pool, a role pool, or the scene's NPC tier. |
| Infrastructure/automation/hazard | System ladder: Simple 1d6 / Managed 2d6 / Regulated 3d6 / Critical 4d6+. |
| Cover / physical obstruction | Circumstance opposition. |
| Range/movement/visibility/injury/poor tools | A concrete acting-pool modifier. |
| Armor / structural protection | Damage reduction after a hit. |
| Impossible scale / missing permission | No roll; change approach, tools, access, or situation first. |

Do not raise resistance merely because a plan is clever or the stakes are high. Danger is not balanced around the Posse, but must be **communicated** so preparation/negotiation/retreat/violence are knowing choices.

---

## 19. Settlements, Factions & Campaign State

*Pages 161-171.* Track the map only where it makes the next decision legible.

### Settlement profile
Name & region (with its Local + Regional Heat) · Purpose · Scale · ~3 Essential systems · Exports/leverage · Dependencies · Governance · Doctrine (Dominant/Tolerated/Rejected) · Campaign state (Heat, Pressure, evidence, searches, restrictions) · Factions & people · Immediate need · Without intervention.

| Scale | Ordinary reach |
|---|---|
| Outpost | One task/route function; a serious failure may end it. |
| Hamlet | Small community, few specialists, little redundancy. |
| Town | Several services/factions; absorbs local loss, not a regional break. |
| City | Multiple districts, institutions, competing power centers. |
| Regional Hub | Its condition changes routes/production/survival beyond itself (Kestrel-scale). |

**Essential systems** (pick ~3; these become Pressure Tracks/rewards/vulnerabilities): Water · Food production · Power · Shelter & atmosphere · Medicine · Transport · Communication · Security · Waste & reclamation · Trade access.

**Mission improvements change facts directly:** restored clinic → local Wound treatment; reliable well → water at price, scarcity track closes; working workshop → gear/vehicle repair; secured route → hazard/hostile control removed; comms relay → info moves farther; public agreement → factions accept a boundary.

### Faction profile
Name & scale · Goal · Immediate objective · Resources · Methods (and evidence left) · Limit · Leadership · Relationships · Current position · Likely next move.

| Faction scale | Plausible reach |
|---|---|
| Local | One district/settlement/crew/route stop. |
| Regional | Several settlements/routes/markets in one region. |
| Planetary | Influence across The Dry (still needs routes, agents, time). |
| Reach-wide | Across worlds and major institutions (not perfect knowledge). |

**Relationships** (may differ by subject): Allied · Cooperative · Transactional · Suspicious · Hostile · Open Conflict. Use a faction's *Likely next move* as a forecast, not an automatic turn.

### Influence, followers, assets
- **Influence** is recorded as *specific standing* per community, not one score (trusted by pump crews; blamed by merchants; feared by raiders; unidentified by the Authority - all at once). Gives permission or a +1d6 circumstance bonus only when directly relevant.
- **Followers/hired crews** use NPC profiles (Ch.12) - motives, Wounds, Reactions, Breaking Points, and the ability to leave; not permanent bonus dice. Record why they follow, what they provide, what the Posse must provide, their limit, and what breaks the arrangement.
- **Assets** (safe house, workshop, vehicle/caravan share, water claim, business, route/salvage rights, office) each carry a benefit **and** an obligation, and give enemies something stationary to threaten.

---

## 20. Powers of the Reach

*Pages 200-213 (narrative detail in `lore.md`).* The institutional constraints the campaign operates under. They are not enemies to defeat but the ceiling that Heat escalates toward (see §11 Intervention).

| Power | Mechanical role in play |
|---|---|
| **Consensus Engine** | Sets survival limits and priority. The ultimate arbiter of what and who a region "can afford." Rarely acts directly; encountered through restricted options and disappeared futures. |
| **Consensus Interface Authority (CIA)** | Interprets, delays, and reframes outcomes. The visible bureaucratic face: checkpoints, advisories, procedure. Governs how Heat becomes response. |
| **Interplanetary Enforcement Mandate (IEM)** | Defines the termination ceiling. Appears at **Intervention** Heat (20+): direct containment, autonomy collapse, objective shifts to ending propagation risk. |
| **The Authority** | On-the-ground governance/enforcement beneath Consensus. Local law, patrols, dispute enforcement. |
| **Orbital Denial Network** | Controls movement and access above The Dry; a reason off-world escape/support is not freely available. |
| **The Annihilation Archive** | The whispered ultimate sanction (see `lore.md`): the record of what the system has chosen to end. |
| **The Maintained** | **Not a lineage.** Machine-persons/collectives who keep infrastructure alive; may be NPCs with Grit+Wounds or Hull+condition (see §14). Motives center on preservation, assigned work, or recognized personhood. |

Regional **Doctrine** (Dominant / Tolerated / Rejected) is how these constraints express as local values, adjusting witnesses, cooperation, and consequences without a morality calculation after every roll.

---

*Reference compiled from the Dead Orbit Decay Core Rulebook. Mechanics sections (1-16) are for VTT implementation; GM/world sections (17-20) support running and content-authoring. Narrative lore lives in `lore.md` and the `guidelines/` lore cards.*
