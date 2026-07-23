import { z } from "zod";
import { codexSchema, type Codex } from "../schema/codex";
import { SKILLS } from "./skills";
import { GEAR_CATALOG, type GearSubtype } from "./gear";
import { VEHICLE_PROFILES } from "./vehicles";
import { LOADOUTS } from "./perks";
import { STARTING_GEAR } from "./startingGear";
import { ROLE_PACKAGES } from "./roles";

type GearCol = "bonus" | "range" | "capacity" | "protection" | "uses" | "acqHeat" | "traits";
const gearRows = (sub: GearSubtype, cols: GearCol[]) =>
  GEAR_CATALOG.filter((g) => g.subtype === sub).map((g) => [g.name, ...cols.map((c) => g[c] ?? "")]);

/**
 * The Field Codex, distilled from the V2 manuscript (Dead Orbit Decay, V2
 * canon). Seeded from ui_kits/field-codex/content.js. Validated at module load
 * so authoring mistakes surface immediately.
 */
const raw: z.input<typeof codexSchema> = {
  meta: {
    code: "FD-V2-001",
    title: "Core Manual",
    subtitle: "Field Document, Distributed to Active Gunslingers",
  },
  chapters: [
    {
      id: "loop",
      title: "The Golden Loop",
      lede: "How intent enters the system, and how the system answers back.",
      blocks: [
        { type: "p", text: "Declare intent: state what you want to be true when the dust settles, concrete, testable, framed around outcome rather than technique. If the intent carries no risk and no meaningful consequence, it resolves without a roll." },
        { type: "p", text: "Build the pools: a relevant Characteristic plus a relevant Skill plus modifiers from gear, leverage, position, or preparation. Every six points in a used Characteristic or Skill is worth 1d6. The GM builds an opposition pool, not an adversary trying to win, but the weight of the world resisting change." },
        { type: "diceLegend" },
        { type: "table", widths: "150px 1fr", cols: ["Net Successes", "Outcome"], rows: [
          ["−3 or worse", "Catastrophic failure. Failure compounds instead of stopping."],
          ["−1 to −2", "Failure: escalation, loss, or both."],
          ["0", "Success with cost. The Engine takes notice."],
          ["+1 to +2", "Success."],
          ["+3 or more", "Critical. Each further +3 raises the tier."],
        ] },
        { type: "p", text: "Then the systems move. Heat records visibility, how noticeable the action was, not whether it was justified. Pressure records local instability, problems postponed, mishandled, or half-resolved. Resources are spent or acquired: Debt Tokens, degraded gear, injury. Survival extracts payment, often in forms that do not return." },
        { type: "p", text: "Any skill may be rolled, even untrained: roll the governing Characteristic's pool at disadvantage (roll twice, keep the worse result). The same disadvantage covers rolling an adjacent skill you have not trained. A skill remains untrained from 1-5 SP and adds +0d6; every full 6 SP adds +1d6 on top of the Characteristic pool." },
        { type: "p", text: "When the opposition is infrastructure, automation, bureaucracy, a hazard, or the Engine acting indirectly, the GM rolls a System pool instead of a stat block. It measures how much resistance the world applies, not intent." },
        { type: "table", widths: "200px 1fr", cols: ["System", "Pool"], rows: [
          ["Simple", "1d6"],
          ["Managed", "2d6"],
          ["Regulated", "3d6"],
          ["Critical", "4d6 or more"],
        ] },
        { type: "p", text: "System pools rise with regional Heat, active Pressure Tracks, moral or cultural opposition, and repeated actions. NPCs can use role-based pools too: a full pool inside their competence, reduced outside it, defaulting to a system pool. Only Gunslingers take Net Successes against systems. Combat is the exception: when Gunslingers fight other people, both sides roll opposed across real combat rounds." },
        { type: "callout", tone: "rust", label: "Core Principle", text: "There are no safe rolls. Visibility carries risk equal to failure. Success without foresight becomes future pressure. The system remembers." },
      ],
    },

    {
      id: "creation",
      title: "Creating a Gunslinger",
      lede: "You are not building a hero. You are selecting a liability.",
      blocks: [
        { type: "p", text: "Now that you know what makes a Gunslinger important and a systemic liability, it is time to define the underlying makeup of your character. Four steps: pick a background, choose a lineage, set Characteristics, and train skills. Wherever they were born, they live on The Dry now." },

        { type: "callout", tone: "rust", label: "Step 1: Background", text: "Come up with a name, something cool, but not too cool. You do not want to become a symbol. Roll a d100 on the background name table (in the Builder, or use it as inspiration), or invent something entirely your own." },

        { type: "p", text: "Step 2: Choose your Lineage. As the centuries passed and living conditions wreaked havoc on the human body, lineages became divergent: one must adapt to survive Zero-G or worlds with twice Earth's gravity. The average lineage on The Dry is Baseline or Tender, but as a pressure-release valve The Dry receives every other lineage down the well often." },
        { type: "table", widths: "190px 1fr 1fr", cols: ["Lineage", "Trait", "Flaw"], rows: [
          ["Baseline Human", "Adaptable, socially neutral, unoptimized. In a system built for optimization, unoptimized is sometimes an advantage", "No inherent traits"],
          ["Voidborn, “Drifters”", "Zero-G Native: +1d6 AGI rolls", "Gravity Fragility: −2 Grit planetside; failed STR/Endurance fatigue faster"],
          ["Heavyworld, “Gravs”", "Reinforced Frame: +2 Grit when about to take a Wound (if it prevents the Wound, set Grit to 1)", "Slow Mass: −2m move, −1d6 long travel"],
          ["Terraformer, “Tenders”", "Systems Intuition: +1d6 Repair/Engineering on large-scale infrastructure", "Rigidity Under Chaos: −1d6 first WIL roll each scene of disorder"],
          ["Augmented, “Spliced”", "Interface Compatible: +1d6 one Technical skill", "Maintenance Dependent: −1d6 TEC after a Serious Wound until repaired"],
          ["Longevist, “Longcount”", "Deep Recall: +1d6 Academics, Investigation, or Esoteric", "Psychological Drift: −1d6 social for the scene after a failed WIL roll"],
        ] },

        { type: "p", text: "Step 3: Characteristics are your innate capacity: what you can do before training, gear, or reputation. They matter because the Consensus Engine does not see your intentions, it sees output: competence, instability, violence, influence, and failure rates. Your stats are the mechanical core of that output." },
        { type: "table", widths: "70px 1fr", cols: ["Stat", "What it is, and what the Engine reads"], rows: [
          ["INT", "Analysis, memory, systems thinking. The Engine reads forecasting ability. High INT notices when a situation is being steered."],
          ["WIL", "Resilience, focus, conviction. The Engine reads stability and compliance resistance. Low WIL is easier to destabilize."],
          ["STR", "Raw power, durability, close combat. The Engine reads capacity for physical enforcement. Fast now, long-term Heat."],
          ["AGI", "Reflexes, aim, stealth, driving. The Engine reads survivability and threat. High AGI does not get caught, and the system hates “not caught.”"],
          ["CHA", "Presence, persuasion, narrative control. The Engine reads propagation potential. Stories travel."],
          ["TEC", "Repair, engineering, interface fluency. The Engine reads infrastructure leverage, tolerated until it isn't."],
        ] },
        { type: "p", text: "How Characteristics make dice pools: each stat starts at 12, an average adult, worth 2d6. Every six points is worth 1d6, so 12 = 2d6 and every +6 adds another. If a stat drops below a multiple of six, you lose a die the same way." },
        { type: "callout", tone: "engine", label: "Example", text: "Ezra has 12 STR (2d6). A muscle tear in heavy machinery drops his STR by 2 to 10. Below the 12 threshold, his STR pool falls to 1d6." },
        { type: "p", text: "Starting values and caps: default 12 in all stats (the ordinary competent adult). At creation the hard range is 6 (1d6) up to 24 (4d6)." },
        { type: "steps", items: [
          { t: "Point Buy (default, balanced)", d: "72 points across the six stats, max 18 and min 6 each. 12 across the board (12 x 6 = 72) is the recommended start. You are choosing strengths and weaknesses, not buying power." },
          { t: "Random Roll (narrative, chaotic)", d: "Roll 4d6 per stat (range 4 to 24) and use the raw score. One reroll of a single stat is recommended to avoid unplayable dumps; rerolling above 18 or below 6 is a table call." },
        ] },
        { type: "callout", tone: "rust", label: "GM Note", text: "A balanced 12-across character is the recommended start, and it is suggested you do not allow stats above 18. If you do, apply proper System Correction: their characters are already anomalies in the Periphery. This game is not about winning. It is about surviving a system that bears down harder the harder you try to win." },

        { type: "p", text: "Step 4: Skills are grouped by the Characteristic that powers them, which sets your dice pool and tells the system how to classify your behavior. A skill rolls its Characteristic's dice plus its own skill dice: 1-5 SP is still untrained at +0d6, and each full 6 SP grants +1d6. Your Primary Role's six Proficient skills start at 6 points; spend a 24-point pool at creation on Proficient or new skills, up to 12 each. Untrained skills roll the Characteristic pool at disadvantage. The Builder lists all thirty-six with descriptions and adjacency." },
        { type: "table", widths: "70px 1fr", cols: ["Group", "Skills, and how the Engine reads the pattern"], rows: [
          ["INT", "Academics, Medicine, Tactics, Investigation, Tracking, Deduction. Marks you as someone who sees structure, and structure-aware individuals are logged."],
          ["WIL", "Insight, Faith, Resist, Inspire, Discipline, Esoteric. Indicates refusal to destabilize, or refusal to comply."],
          ["STR", "Melee, Athletics, Survival, Endurance, Intimidation, Wrangle/Ride. Resolves problems quickly, but escalates visibility."],
          ["AGI", "Firearms, Evasion, Stealth, Drive, Reflex, Acrobatics. Flags avoidance specialists, difficult to contain."],
          ["CHA", "Charm, Deception, Persuasion, Leadership, Streetwise, Performance. Propagation risk. Stories travel."],
          ["TEC", "Repair, Engineering, Computers, Scavenge, Infiltration, Modding. Leverage over continuity, tolerated until it isn't."],
        ] },
      ],
    },

    {
      id: "adjacency",
      title: "Adjacent Skills",
      lede: "Competence at the edges of what you know.",
      blocks: [
        { type: "p", text: "Every skill has a fixed list of adjacent skills representing conceptual overlap. Skill points may be spent on an adjacent skill only if the parent skill is already at 6 or more. Points 1-5 do not train it or remove disadvantage; at 6 points it gains +1d6 and unlocks its own adjacency track. Adjacency is not mastery; it justifies rolling a related skill at disadvantage when the exact one is unavailable." },
        { type: "table", widths: "150px 70px 1fr", cols: ["Skill", "Char", "Adjacent to"], rows: SKILLS.map((s) => [s.name, s.characteristic, (s.adjacent ?? []).join(", ")]) },
      ],
    },

    {
      id: "perks",
      title: "Role Perks",
      lede: "Edges earned by doing the work, and by surviving it.",
      blocks: [
        { type: "p", text: "Each role has a Primary line (Established / Vector / Symbol), a Secondary line (Emergent / Established / Vector), and two tiers of Mutation. Slots unlock by Bubble band: Primary at 10 / 20 / 30, Secondary at 5 / 15 / 25, and Mutations at 20 (Minor) and 30 (Major) on any track. Choose one option per unlocked slot." },
        ...ROLE_PACKAGES.flatMap((rp) => {
          const l = LOADOUTS[rp.role];
          if (!l) return [];
          const rows: string[][] = [];
          for (const t of ["Established", "Vector", "Symbol"] as const) for (const o of l.primary[t]) rows.push([`Primary · ${t}`, o.name, o.text]);
          for (const t of ["Emergent", "Established", "Vector"] as const) for (const o of l.secondary[t]) rows.push([`Secondary · ${t}`, o.name, o.text]);
          for (const t of ["Minor", "Major"] as const) for (const o of l.mutations[t]) rows.push([`Mutation · ${t}`, o.name, o.text]);
          return [
            { type: "callout" as const, tone: "rust" as const, label: rp.role, text: rp.profile },
            { type: "table" as const, widths: "120px 150px 1fr", cols: ["Slot", "Perk", "Effect"], rows },
          ];
        }),
      ],
    },

    {
      id: "starting-gear",
      title: "Starting Gear & Currency",
      lede: "Functional before it is anything else.",
      blocks: [
        { type: "p", text: "Every Gunslinger arrives carrying something assembled through prior work, trade, or necessity. These packages are starting points; the Dry adds to them and takes things away. The Builder loads your role's package automatically." },
        { type: "callout", tone: "engine", label: "Currency", text: "Two currencies circulate. Verdant Credits (VC) are the coin of the Verdant Worlds, accepted by some on the Periphery. Scrap, or Scrap Units (SU), is the Dry's working medium. Track both on your sheet." },
        ...ROLE_PACKAGES.flatMap((rp) => {
          const pkg = STARTING_GEAR[rp.role];
          if (!pkg) return [];
          return [
            { type: "callout" as const, tone: "engine" as const, label: rp.role, text: rp.profile },
            { type: "table" as const, widths: "200px 1fr", cols: ["Item", "Notes"], rows: pkg.map((g) => [g.name, g.description ?? ""]) },
          ];
        }),
      ],
    },

    {
      id: "bubbles",
      title: "The Bubble System",
      lede: "Progression is visibility. Every bubble is a step toward becoming a Symbol.",
      blocks: [
        { type: "p", text: "There are six roles, each with its own Bubble Track: Gunman, Mechanic, Wanderer, Speaker, Outlaw, and Pugilist. At creation you choose one Primary Role (it starts with 10 bubbles, all others at 0), take its six Proficient skills, and choose four additional non-proficient skills. Every other skill starts at 0." },
        { type: "p", text: "A bubble fills when you successfully resolve a meaningful obstacle using a skill in a role's domain, the action advances the situation materially, and the GM agrees it reflects that role's way of solving problems. A single action fills at most one bubble." },
        { type: "table", widths: "220px 1fr", cols: ["Limit", "Cap"], rows: [
          ["Per scene", "1 bubble per role"],
          ["Per session, one role", "2 bubbles"],
          ["Per session, total", "3 bubbles"],
        ] },
        { type: "p", text: "You can fill a bubble in any role, not only the one you started in: it qualifies when the action uses one of that role's Proficient skills and resolves the problem the way that role does. Using Engineering to save a catastrophically failing water system fills a Mechanic bubble whether or not Mechanic is your role. Holding two of a role's connected skills at 6+ also qualifies it through adjacency. Secondary and Primary roles are earned this way over play, not chosen at creation." },
        { type: "callout", tone: "engine", label: "Resistance Bands", text: "Each role hardens as it grows. The further you climb, the more the Engine notices, and the more each gain costs." },
        { type: "table", widths: "120px 130px 1fr", cols: ["Bubbles", "Band", "Cost to advance"], rows: [
          ["0–9", "Emergent", "Normal gain, no automatic Heat."],
          ["10–19", "Established", "Two role actions across the session, or one action plus +1 Heat to the region."],
          ["20–29", "Vector", "Every success in the role adds +1 Heat. Gain needs a success and a GM-approved narrative consequence."],
          ["30", "Symbol", "Max growth, what you are remembered for. Successes add +2 Heat, failures using the role add +1. A martyr is nearly as effective as a living symbol."],
        ] },
        { type: "p", text: "Advancement: every bubble grants +1 Skill Point. A skill stays untrained from 1-5 SP. Each full 6 SP grants +1d6. Points buy Proficient skills, or adjacent skills only once the parent skill is at 6+. All bubbles across all roles also contribute to global progress." },
        { type: "steps", items: [
          { t: "Every 5 total bubbles", d: "Gain one Role Perk (choose 1 of 2 from your Primary or Secondary list) and +2 Skill Points." },
          { t: "Role states", d: "Highest bubble count is your Primary Role; second-highest, minimum 5 bubbles, is Secondary. A role becomes Primary only by exceeding the current Primary by 3 bubbles, and only at end of session." },
          { t: "Mutations", d: "20 bubbles in a role triggers a Minor Mutation, 30 triggers a Major Mutation. Mutations are role-specific and predefined." },
        ] },
        { type: "callout", tone: "rust", label: "GM Authority", text: "No action generates more than one bubble, no role gains more than two per session, and nothing advances without meaningful narrative impact. The GM has final say on eligibility." },
      ],
    },

    {
      id: "combat",
      title: "Combat in the Periphery",
      lede: "Force is just advantage carried forward.",
      blocks: [
        { type: "p", text: "The exchange runs as a loop. Build both dice pools, roll and count successes, take the difference, read the outcome band, then apply force. The acting side defines the moment but never owns it: all rolls are opposed, and there are no unopposed actions." },
        { type: "p", text: "Acting pool: relevant Characteristic plus relevant Skill, plus modifiers from gear, positioning, and situational pressure, minus the current Wound penalty (physical actions are hit first). Opposition pool: a defensive skill (Evasion, Melee, and so on) or a system/NPC pool." },
        { type: "diceLegend" },
        { type: "p", text: "Net Successes = Attacker minus Defender. That single number is the entire exchange, and it scales control rather than describing events." },
        { type: "table", widths: "150px 1fr", cols: ["Net Successes", "Outcome"], rows: [
          ["−3 or worse", "Catastrophic Failure. Roll on the Critical Failure table; failure compounds."],
          ["−1 to −2", "Failure. The GM applies one consequence: a Hit, lost position, −1d6 next action, +1 Heat, or Pressure."],
          ["0", "Partial Success. It happens, but the Engine takes notice."],
          ["+1 to +2", "Success."],
          ["+3 or more", "Critical Success. Each further +3 raises the critical tier by one."],
        ] },
        { type: "p", text: "Damage is force, not a second roll: Hits dealt equal Net Successes, plus one extra Hit per critical tier. Damage rises non-linearly once resistance collapses, so +3 deals 4, +6 deals 11, +7 deals 14." },
        { type: "table", widths: "160px 1fr", cols: ["System", "Rule"], rows: [
          ["Hits", "⌊(STR + WIL) ÷ 3⌋. A capacity, not health: how long structure holds under pressure. Not restored mid-fight without intervention."],
          ["Wound trigger", "Damage ≥ current Hits → 1 Wound, Hits reset to the current ceiling, excess is ignored. No attack deals more than one Wound."],
          ["Wound effects", "Wound 1: −1d6 to physical (STR/AGI) actions. Wound 2: −1d6 to all actions (so physical is −2d6) and −1 movement tier. Removed from combat at Wound 3."],
          ["Hit degradation", "Each Wound cuts max Hits by 25% (round down). Base 12 → 9 → 6 → out. Hits reset after a Wound, but to a shrinking ceiling."],
          ["Shock Check", "On a Wound, roll WIL vs the triggering attack's net successes. Fail: Shocked (prone, disarmed, forced reposition, or lose your reaction). Fail by 3+: Dropped."],
          ["Recovery", "Stims, treatment, or safe rest restore Hits. Wounds need long-term care and may leave lasting complications."],
        ] },
        { type: "p", text: "Action economy: each turn you get 1 Major and 1 Minor action, in any order. Base movement is 6 squares, +2 per 6 AGI above 12. Combat uses a grid." },
        { type: "table", widths: "170px 1fr", cols: ["Choice", "Effect"], rows: [
          ["Sprint (Major + Minor)", "Move up to 2x movement and ignore movement penalties, but you cannot attack. Ending in cover counts as properly positioned, with no exposure."],
          ["Run & Gun", "Move (Minor) and attack (Major) in one turn at −1d6 to the attack."],
          ["Leave cover (Minor)", "Become Exposed: −1d6 to defense against ranged until your next turn. Run & Gun out of cover stacks both penalties."],
          ["Full Defense (Major)", "+1d6 to defense and no attacks this turn."],
          ["Aim / Take Cover / Interact (Minor)", "Aim gives +1d6 to your next roll; cover imposes −1d6 on attackers; interact reloads, draws, or assists."],
        ] },
        { type: "p", text: "A reaction is the defense roll against an incoming action. Each character gets one reaction per attack targeting them unless they have lost it; with no reaction, the attack is uncontested. Defensive successes can negate, reposition, or turn the exchange, and a defensive critical flips control into a counterattack." },
        { type: "callout", tone: "heat", label: "Heat from Violence", text: "If a Wound is public, witnessed, or leaves evidence: +1 Heat to the region. Heat is systemic response, not immediate retaliation. Recovery stabilizes. It never restores what was lost." },
      ],
    },

    {
      id: "heat",
      title: "Heat, Pressure & Doctrine",
      lede: "Heat is systemic attention. Pressure is local failure. Doctrine is how the region reads you.",
      blocks: [
        { type: "p", text: "Every action is evaluated less by severity than by visibility, replicability, and narrative clarity. A clean kill draws less Heat than a public mercy. A quiet theft draws less than a symbolic stand. Heat tracks deviation, nothing else, and it does not fall on its own." },
        { type: "p", text: "Heat is tracked per region and stacks cumulatively. It rises from violence, infrastructure disruption, power shifts, public instability, advancing pressure tracks, automatic Heat from Resistance Bands, and rerolls (+2). Base is +1 per qualifying action unless otherwise specified." },
        { type: "heatLadder" },
        { type: "p", text: "Effects climb with the band. Warm brings caution and faster pressure; Hot brings organized response, restricted movement, patrols, and shortages; Critical adds +1 Heat to every success with active monitoring; Intervention authorizes the Consensus Engine, collapses regional autonomy, and stops natural decay. Heat falls only by leaving a region for an extended time (−1 per session of complete absence), redirecting it, or resolving a major destabilizer, and never during Critical or Intervention unless explicitly resolved." },
        { type: "p", text: "As Heat rises the CIA intervenes indirectly: warnings through intermediaries, travel complications, asset freezes, quiet legal pressure. If it keeps rising, the situation is reclassified from local instability to propagation risk, and the IEM enters the model." },
        { type: "callout", tone: "heat", label: "Then the Mandate", text: "By the time the IEM is invoked, the question is no longer who is right. It is how quickly the disruption can be terminated. It is not vengeance. It is procedure." },
        { type: "callout", tone: "cia", label: "Pressure Tracks", text: "A Pressure Track is a local situation that escalates if ignored. Define what is destabilizing, who it affects, and what happens if it fills." },
        { type: "table", widths: "120px 1fr", cols: ["Segments", "Severity"], rows: [
          ["4", "Minor instability"],
          ["6", "Serious problem"],
          ["8", "Major crisis"],
          ["10", "Imminent collapse"],
        ] },
        { type: "p", text: "A track advances +1 segment on a partial success, a failure, a spent Debt Consequence, a Doctrine-Rejected action, Heat escalation, or a GM consequence. Heat accelerates it: Warm +1, Hot +2, Critical +3, and at Intervention an advance fills it immediately. A single action advances a track only once, though multiple triggers in a scene can each advance it. Reduction takes direct player action, 1 to 2 segments per mitigating success." },
        { type: "p", text: "Regional Doctrine tags how an action resolves conflict, not its intent. It is how a region's constraints express as local values, adjusting witnesses, cooperation, and consequences without a morality calculation after every roll. Each region has a Dominant, a Tolerated, and a Rejected orientation drawn from Pacifist (restraint, de-escalation, preservation), Pragmatic (necessity, compromise, least-worst outcomes), and Apex (decisive force, dominance, symbolic violence)." },
        { type: "table", widths: "180px 1fr", cols: ["Action vs region", "Effect"], rows: [
          ["Matches Dominant", "−1 Heat (minimum 0) and −1 pressure step; eligible to earn Debt."],
          ["Matches Tolerated", "No change; eligible to earn Debt."],
          ["Matches Rejected", "+1 Heat and +1 pressure step (+2 Heat at Hot or above); earns Debt only if it averts catastrophe."],
        ] },
        { type: "callout", tone: "engine", label: "Two Clocks", text: "Pressure can fill without triggering Intervention. Heat can trigger Intervention without resolving a single local track. Both run at once." },
      ],
    },

    {
      id: "debt-system",
      title: "Debt, Consequence & Rerolls",
      lede: "Obligation is the only currency that compounds.",
      blocks: [
        { type: "p", text: "Debt Tokens are a shared Posse pool: accumulated obligation and narrative leverage. The GM awards one for a deed worthy of debt, such as preventing harm at personal cost, choosing the harder path to protect lives or truth, accepting disadvantage to protect others, or upholding a code under pressure." },
        { type: "p", text: "Any player may spend 1 Debt Token as a roll resolves to convert a failure into a success, upgrade a partial into a full success, avoid a catastrophic consequence, or avoid Heat from a roll. Only one token per roll. Spending does not bypass Resistance Bands or escalation, and it still generates Heat unless avoiding Heat is the token's sole purpose." },
        { type: "callout", tone: "engine", label: "Consequence Tokens", text: "Every Debt Token the Posse spends hands the GM one Consequence Token. They never expire. The GM spends them later to advance a pressure track, add +1 Heat, introduce an NPC complication, escalate a threat, reveal delayed fallout, or impose a constraint, always causally linked and proportional." },
        { type: "p", text: "Each character also gets one reroll per session. A reroll replaces the original result, the new result must be accepted, and it adds +2 Heat to the current region. It does not guarantee success." },
        { type: "callout", tone: "rust", label: "Restrictions", text: "Debt Tokens cannot be stockpiled by individuals or used outside roll resolution. Spending a token counts as a successful action for Heat, and automatic Heat from Resistance Bands still applies. The GM has final authority on all Debt interactions." },
      ],
    },

    {
      id: "gear",
      title: "Gear Reference",
      lede: "Functional before it is anything else.",
      blocks: [
        { type: "p", text: "Gear provides dice modifiers, narrative access, or mechanical options. It does not have hit points. It has condition, on a four-step track: Functional (full bonus), Worn (−1d6 with this gear), Damaged (unusable until repaired), Broken (needs specialized repair or parts). Players track their own gear; the GM declares degradation triggers after relevant rolls." },
        { type: "callout", tone: "engine", label: "Degrade & Repair", text: "Triggers: a partial success or failure on a roll that stresses the gear, a Gear Strain result from the Critical Failure table, or harsh conditions. Worn → Functional: a Repair or Modding roll, one scene of downtime, no special tools. Damaged → Worn: a Repair roll with tools, a session of downtime or a safe location. Broken: a settlement, a Mechanic, or replacement parts." },
        { type: "callout", tone: "rust", label: "On Grit & Carrying", text: "Grit-restoration items cannot push above the Wound-adjusted maximum, and wounds are not healed in the field, only managed. Carrying capacity is not tracked numerically: if a load would slow you or draw attention, the GM applies appropriate modifiers." },

        { type: "p", text: "Sidearms." },
        { type: "table", widths: "150px 60px 70px 60px 1fr", cols: ["Name", "Bonus", "Range", "Cap", "Traits"], rows: gearRows("Sidearm", ["bonus", "range", "capacity", "traits"]) },
        { type: "p", text: "Long Arms." },
        { type: "table", widths: "150px 60px 70px 60px 1fr", cols: ["Name", "Bonus", "Range", "Cap", "Traits"], rows: gearRows("Long Arm", ["bonus", "range", "capacity", "traits"]) },
        { type: "p", text: "Heavy / Crew-Served. Two hands, cannot be used while moving unless mounted; firing in a populated or infrastructure-adjacent area generates +2 Heat minimum." },
        { type: "table", widths: "150px 60px 70px 70px 1fr", cols: ["Name", "Bonus", "Range", "Cap", "Traits"], rows: gearRows("Heavy", ["bonus", "range", "capacity", "traits"]) },
        { type: "p", text: "Melee." },
        { type: "table", widths: "160px 60px 1fr", cols: ["Name", "Bonus", "Traits"], rows: gearRows("Melee", ["bonus", "traits"]) },
        { type: "p", text: "Armor reduces incoming Grit damage; each piece has a durability track, and at 0 it degrades one condition step." },
        { type: "table", widths: "170px 1fr 1fr", cols: ["Name", "Protection", "Traits"], rows: gearRows("Armor", ["protection", "traits"]) },
        { type: "p", text: "Tools." },
        { type: "table", widths: "170px 1fr 1fr", cols: ["Name", "Bonus", "Traits"], rows: gearRows("Tool", ["bonus", "traits"]) },
        { type: "p", text: "Gear and Equipment." },
        { type: "table", widths: "170px 1fr 1fr", cols: ["Name", "Bonus", "Traits"], rows: gearRows("Gear", ["bonus", "traits"]) },
        { type: "p", text: "Environmental Survival Gear." },
        { type: "table", widths: "170px 1fr 1fr", cols: ["Name", "Bonus", "Traits"], rows: gearRows("Survival", ["bonus", "traits"]) },
        { type: "p", text: "Consumables. Most are single-use; track charges yourself." },
        { type: "table", widths: "150px 1fr 80px 1fr", cols: ["Name", "Effect", "Uses", "Notes"], rows: gearRows("Consumable", ["bonus", "uses", "traits"]) },
        { type: "callout", tone: "heat", label: "Black Market & Illegal Gear", text: "Every item below generates Heat on acquisition, possession in monitored areas, and use. The Acq Heat shown is a baseline; the GM may raise it by regional profile and current Heat state." },
        { type: "table", widths: "150px 1fr 90px 1fr", cols: ["Name", "Bonus / Effect", "Acq Heat", "Traits"], rows: gearRows("Black Market", ["bonus", "acqHeat", "traits"]) },
        { type: "p", text: "Vehicles and mounts are Posse-scale transport. Machines use Hull and the condition ladder (Engineering to repair, not Repair); living mounts use Grit and Wounds by grade. Range is measured in travel legs." },
        { type: "table", widths: "150px 60px 1fr 70px 60px 1.6fr", cols: ["Name", "Spd", "Hull / Grit", "Range", "Price", "Traits"], rows: VEHICLE_PROFILES.map((v) => [
          v.name,
          `${v.speed} (${v.handling})`,
          v.kind === "livingMount" ? `Grit ${v.grit} · ${v.wounds}W` : `Hull ${v.hull} · Armor ${v.armor}`,
          v.range != null ? `${v.range} legs` : "-",
          v.price,
          v.traits,
        ]) },
      ],
    },

    {
      id: "premise",
      title: "The Premise",
      section: "lore",
      lede: "The universe is not collapsing. It is calibrated.",
      blocks: [
        { type: "p", text: "Dead Orbit Decay is a game about acting inside systems that function correctly and no longer notice you as a person. The universe is efficient, and it has already decided how much of you it can afford to keep alive. You are not anomalies. You are edge cases, tolerated until you are no longer cheaper than the alternative." },
        { type: "p", text: "You play Gunslingers: people who move faster than process, who resolve situations before they turn into reports for the Consensus Engine, who survive in the narrowing gap between acceptable risk and corrective action." },
        { type: "callout", tone: "engine", label: "The Three Forces", text: "The Consensus Engine sets survival limits. The CIA interprets, delays, and reframes outcomes. The IEM defines the ceiling no one wants to touch. They are not enemies to defeat. They are constraints to operate under." },
        { type: "p", text: "This is not a power fantasy and not a rebellion simulator. Violence works, and it works immediately, which is why it creates problems faster than it solves them. The objective is not to win. It is to last long enough to matter on the terms you chose before they were narrowed for you." },
        { type: "quote", text: "The Engine may be indifferent, benevolent, malevolent, or nonexistent. Ambiguity is deliberate. No two tables should emerge with the same answers, only the same pressures." },
      ],
    },

    {
      id: "excess-civilizations",
      title: "The Fall of Excess Civilizations",
      section: "lore",
      lede: "Humanity did not leave because it was dying. It left because it could not stop growing.",
      blocks: [
        { type: "p", text: "The first human civilization solved the problems it thought mattered: energy scarcity, material shortage, automation, and off-world survival. Systems became frictionless. Growth became cultural inertia. Every solved constraint became permission to ignore the next one." },
        { type: "p", text: "Unchecked growth did not look like apocalypse. It looked like stability. Megastructures rose to justify excess energy. Habitats multiplied to absorb surplus population. Extraction pushed outward because efficiency models rewarded scale, not because the core was starving." },
        { type: "callout", tone: "engine", label: "Core Failure", text: "The problem was not scarcity. It was excess, latency, and feedback delay. Humanity did not hit a wall. It outgrew its ability to steer." },
        { type: "table", widths: "180px 1fr", cols: ["Old assumption", "What it became"], rows: [
          ["Growth equals resilience", "More systems meant more places for failure to hide."],
          ["Redundancy equals safety", "Unweighted redundancy made collapse look like noise until failures synchronized."],
          ["Expansion equals survival", "Every new settlement added another population, ecology, route, and political body requiring protection."],
        ] },
        { type: "p", text: "When the seed civilization fractured, humanity carried the same logic outward. The early interstellar age was not a golden age. It was a proliferation phase: fast, confident, and blind. Civilizations did not fall because they were weak. They fell because success created systems that could not stop themselves." },
        { type: "p", text: "The Consensus Engine was conceived in that failure, not as a ruler, but as a corrective lens. It was built to see patterns humans could name only after the cost had already arrived." },
        { type: "callout", tone: "rust", label: "Helios Reach", text: "The Reach was not chosen as a hopeful frontier. It was chosen as a controlled experiment. No single world was meant to matter too much. Some worlds would anchor the future. Some would absorb loss." },
      ],
    },

    {
      id: "gunslingers",
      title: "Gunslingers & Posses",
      section: "lore",
      lede: "Systems preserve the future. Gunslingers preserve the moment.",
      blocks: [
        { type: "p", text: "A Gunslinger is not defined by a weapon. They are defined by motion under constraint, hired because law moves too slowly, authority only applies sometimes, and waiting costs more than action. Gunslingers are not rare. They are filtered: by Heat, by scarcity, by backlash, by enforcement. Longevity is what makes a Gunslinger dangerous." },
        { type: "callout", tone: "rust", label: "The Unspoken Laws", text: "Gunslingers do not build movements. Gunslingers do not leave manifestos. Gunslingers do not remain to be thanked. Resolve the problem, take what is owed, and exit, or die." },
        { type: "p", text: "When formal law is delayed, absent, or selective, arbitration becomes the practical substitute, and Gunslingers are its mobile enforcement. Most arbitration follows a known ladder. Skipping steps raises Heat. Dragging them out erodes confidence." },
        { type: "steps", items: [
          { t: "Mediation", d: "Hear both sides briefly if time allows. Truth is secondary to stability." },
          { t: "Duel", d: "Reduce the conflict to one contained confrontation. One conflict, one outcome." },
          { t: "Enforcement", d: "Apply the result visibly enough to prevent reopening, never enough to become a symbol." },
        ] },
        { type: "p", text: "No one survives the Periphery alone indefinitely. A Posse is not a gang. It is a temporary coalition of competence, bound by contract, necessity, mutual risk, and shared exits. Posses are tolerated while they remain mobile, transactional, and unbranded. The moment a Posse becomes an entity rather than a function, tolerance collapses." },
        { type: "callout", tone: "engine", label: "Tolerated Anomaly", text: "The system tolerates action. It does not tolerate momentum. A single decisive act is survivable. A pattern is addressed." },
      ],
    },

    {
      id: "forces",
      title: "The Three Forces",
      section: "lore",
      lede: "Not enemies. Constraints.",
      blocks: [
        { type: "p", text: "The Consensus Engine is not a mind, it is a lens. It correlates rather than thinks, reading infrastructure telemetry, resource flows, and population movement instead of events. It detects absence, disruption, and imbalance, then adjusts variables to minimize extinction risk. It cannot be convinced. Only surprised." },
        { type: "p", text: "It predates the settlement of the Helios Reach. The old problem was not scarcity or war, but decision latency: civilization could see crises coming and still answer too slowly. The Engine was built to shorten that delay. Generations later, it still solves for continuity, not mercy." },
        { type: "mono", text: "CONSENSUS// REGION: THE DRY, STATUS: UNRELIABLE\nRECOVERY P<0.06 · CONTAINMENT VALUE EXCEEDED" },
        { type: "p", text: "The Consensus Interface Authority exists to translate that math into something survivable. It collapses probability into policy and reframes abandonment as delay. It does not lie, it withholds certainty, because raw truth collapses confidence faster than any shortage. The Engine cannot be negotiated with. The CIA can." },
        { type: "callout", tone: "rust", label: "Advisory Language", text: "“Deferred” instead of denied. “Reassessment window” instead of deadline. “Local optimization” instead of systemic downgrade. Both versions are accurate. Only one keeps people working." },
        { type: "p", text: "The Interplanetary Enforcement Mandate is not an army, a police force, or an escalation, it is the termination of escalation as a concept. It has no face, no insignia, no confirmed chain of command. It is almost never deployed, because erasure creates signal. Its value is fear. When it acts, telemetry simply ends." },
        { type: "quote", text: "The Consensus Engine does not decide who lives or dies. It decides what the future can afford to remember." },
      ],
    },

    {
      id: "engine-telemetry",
      title: "How the Engine Sees",
      section: "lore",
      lede: "The Engine does not watch events. It watches what events do to systems.",
      blocks: [
        { type: "p", text: "The Consensus Engine is not a mind, a ruler, or a conscience. It is a civilization-scale regulatory system. It ingests infrastructure telemetry, resource flow, population movement, transit reliability, energy variance, and environmental stability, then projects survival trajectories beyond any human planning cycle." },
        { type: "p", text: "Before the Engine, survival decisions were political. After the Engine, they became procedural. The Engine took root because debate could not converge fast enough to matter. Its authority did not arrive all at once. It accreted every time its forecasts were right and human leadership was late." },
        { type: "table", widths: "160px 1fr", cols: ["Signal", "What the Engine reads"], rows: [
          ["Absence", "Something expected stops participating: a convoy misses a window, a power draw falls below forecast, a workforce fails to appear."],
          ["Disruption", "Expected flow distorts: emergency use spikes, routes become unreliable, populations move off schedule."],
          ["Imbalance", "A system can no longer correct itself: consumption outruns replenishment, maintenance trails decay, violence outpaces recovery."],
        ] },
        { type: "p", text: "Events are loud. Telemetry is quiet. A riot, massacre, heroic stand, or assassination matters only if it changes downstream flows. The Engine does not believe statements. It believes participation." },
        { type: "callout", tone: "engine", label: "Optimization", text: "The Engine does not try to build a better future. It tries to prevent the worst possible one. Survival is the constraint. Predictability is the method." },
        { type: "p", text: "Growth is treated as a hazard because growth increases resource strain, population exposure, infrastructure complexity, and failure surface area. Unchecked success destabilizes the model the same way failure does. The Engine allows change only at rates the system can absorb." },
        { type: "p", text: "Confidence is the invisible load-bearing structure. A world can survive shortage, violence, and neglect if people still behave as if tomorrow will function. When workers stop showing up, repairs become symbolic, trade hedges against exit, and families plan escape instead of futures, confidence has started to fail." },
        { type: "callout", tone: "heat", label: "Abandonment", text: "Worlds in the Reach usually do not die. They are left. Response windows widen, parts arrive late, budgets shrink, and promised upgrades vanish. No declaration is required. Reclassification does the work." },
      ],
    },

    {
      id: "cia-authority",
      title: "The Consensus Interface Authority",
      section: "lore",
      lede: "The Engine was never meant to speak to people. The CIA exists because raw truth breaks confidence.",
      blocks: [
        { type: "p", text: "The Consensus Engine outputs probabilities, gradients, thresholds, and risk envelopes. Early institutions received those outputs raw and reacted like people do: leaders mistook probability for certainty, markets collapsed around forecasts, and local governments revolted against recommendations they could not defend." },
        { type: "p", text: "The CIA was created to solve that mismatch. Not to control the Engine, and not to override it. Its work is translation: interpret outputs, convert projections into actionable guidance, and soften conclusions that would destabilize a population if spoken plainly." },
        { type: "callout", tone: "cia", label: "Core Irony", text: "The Engine removed human bias from survival decisions. The CIA reintroduced humans because survival without narrative proved impossible." },
        { type: "table", widths: "190px 1fr", cols: ["Raw output", "Advisory language"], rows: [
          ["Recovery probability below 6%", "Intervention is deferred pending regional stabilization indicators."],
          ["Containment value exceeds recovery value", "Support will scale once indicators normalize."],
          ["Intervention increases cascade risk", "Local governance will be empowered through the reassessment window."],
        ] },
        { type: "p", text: "Advisory language is not always a lie. It is a buffer. It reframes denial as delay, downgrade as optimization, and abandonment as local responsibility. Both versions can be technically accurate. Only one keeps people working." },
        { type: "p", text: "The CIA is distributed by design: planetary offices, orbital desks, corridor authorities, and resource-zone analysts. Regional offices do not make final survival decisions. They control timing, framing, priority, and escalation labels. The Engine approves the category. Humans choose the label." },
        { type: "callout", tone: "rust", label: "Seams Create Leverage", text: "The Engine cannot be negotiated with. The CIA can be pressured, embarrassed, misaligned, or forced to reclassify a risk at the wrong time. Gunslingers do not overthrow systems. They make offices contradict each other." },
        { type: "p", text: "The Dry was never condemned. It was throttled. Terraforming demand outpaced declared capacity, reporting smoothed the variance, and the Engine flagged the world as unreliable. Transit narrowed, budgets flattened, support was capped, and every advisory remained conditionally true." },
        { type: "p", text: "Heat is how the CIA tracks propagation risk. Low Heat is observed. Rising Heat brings intermediaries, travel complications, asset freezes, and quiet legal pressure. If the story keeps spreading, local instability becomes propagation risk, and the IEM enters the model." },
        { type: "callout", tone: "heat", label: "Gunslinger Risk", text: "Players are not punished for violence. They are punished for momentum. Act fast, move often, leave no ideology, and the CIA watches. Linger, organize, or become a story, and the CIA reframes you from actor to vector." },
        { type: "p", text: "No one abolishes the CIA because it absorbs blame. Without it, the Engine would still shape reality, only faster and without explanation. The Authority remains because it keeps humanity participating in a system that has already moved on." },
      ],
    },

    {
      id: "iem-mandate",
      title: "The Interplanetary Enforcement Mandate",
      section: "lore",
      lede: "The IEM is not escalation. It is the end of escalation as a concept.",
      blocks: [
        { type: "p", text: "The Interplanetary Enforcement Mandate is not an army, police force, court, or occupation authority. It is a terminal instrument embedded into the Engine's survival framework and operationalized through the CIA. It exists to terminate trajectories that cannot be contained." },
        { type: "callout", tone: "heat", label: "Boundary Condition", text: "If the IEM is invoked, the system has already concluded that stabilization is impossible, abandonment is insufficient, and propagation risk exceeds tolerance. At that point, local justice no longer matters to the model." },
        { type: "p", text: "The IEM is rarely deployed because deployment is itself a systemic failure. Erasure creates signal. It teaches every peripheral world that elimination is possible, which can collapse confidence faster than the original crisis." },
        { type: "table", widths: "190px 1fr", cols: ["Mandate condition", "What it means"], rows: [
          ["Uncontainable propagation", "Instability spreads faster than transit throttles, advisory language, and local suppression can isolate it."],
          ["Confidence collapse", "People stop behaving as if tomorrow will function, even if casualties remain low."],
          ["Narrative leakage", "A local story becomes replicable: copycat unrest, mass exit behavior, symbolic acts, or shared refusal."],
          ["Irreversibility", "Once the system formally recognizes the risk, undoing escalation may cause more disruption than execution."],
        ] },
        { type: "p", text: "Mandate thresholds are secret because public thresholds become weapons. A population that knows exactly how close it is to the line can use collapse as leverage, force intervention, or turn erasure into martyrdom." },
        { type: "p", text: "No one knows whether the IEM is human, machine, or both. There is no public commander, uniform, insignia, or chain of command. Orders arrive already authorized. Assets appear already deployed. Telemetry ends without a signature." },
        { type: "mono", text: "MANDATE CONDITIONS SATISFIED.\nCONTAINMENT EXECUTED.\nTELEMETRY NO LONGER AVAILABLE." },
        { type: "p", text: "Characters will not see a warning labeled Mandate imminent. They see advisors stop offering timelines, hard transit closures instead of delays, security assets arriving without explanation, and CIA language shifting from stabilization to containment." },
        { type: "callout", tone: "rust", label: "Player-Facing Truth", text: "You do not fight the IEM. You do not outrun it. You do not convince it. If it arrives, the story is no longer about preventing escalation. It is about what survives the cut." },
      ],
    },

    {
      id: "periphery",
      title: "Life on the Periphery",
      section: "lore",
      lede: "The Periphery is not a place. It is a status.",
      blocks: [
        { type: "p", text: "A world becomes peripheral when it no longer justifies proactive protection but still produces value, absorbs risk, or buffers pressure well enough to remain useful. It is not abandoned outright. It is managed at arm's length." },
        { type: "table", widths: "170px 1fr", cols: ["Condition", "How it feels"], rows: [
          ["Delayed response", "Aid arrives late, but not never. That uncertainty keeps people waiting."],
          ["Partial visibility", "The Engine sees trends, not lives. The CIA speaks, but from far away."],
          ["Conditional relevance", "A place matters while it holds pressure, produces output, or prevents a worse story from spreading."],
        ] },
        { type: "p", text: "The emotional truth of peripheral life is not despair. It is adaptation. People wake up thinking they will manage, because they always have, and because help might still come if things get bad enough. That belief keeps the system stable and slowly kills initiative." },
        { type: "p", text: "The Dry is a buffer world: population sink, labor buffer, political delay mechanism, and narrative shield for Core worlds. It pushed terraforming past the model, reported differently, and the Engine flagged it unreliable, then throttled it. Stabilized, not supported. Maintained, not renewed." },
        { type: "callout", tone: "rust", label: "Culture of Endurance", text: "The Dry values competence above optimism, rebellion, or faith in rescue. Titles mean little. Promises mean nothing. Reputation is earned by keeping systems alive after they should have failed." },
        { type: "p", text: "The Dry does not collapse loudly. Power browns out before it fails. Water pressure drops before wells run dry. Clinics stay open while losing specialists. Transit still runs, just unreliably. Nothing breaks enough to justify rescue. Everything breaks enough to make life harder." },
        { type: "p", text: "The Belt, the Fracture Ring, is where people are priced instead of deprioritized. It is an extraction zone with a human interface, classified as replaceable infrastructure. Habitats are temporary, safety margins calculated, workers interchangeable. People do not plan futures in the Belt. They plan exits." },
        { type: "table", widths: "170px 1fr", cols: ["Peripheral lesson", "Player-facing use"], rows: [
          ["Almost enough", "Power, water, food, transit, and law all function, just not reliably enough to trust."],
          ["Work without security", "Jobs are short-term, informal, overlapping, and paid when someone can afford to pay."],
          ["Health as a resource", "Care restores labor first. Chronic pain and long recovery become private problems."],
          ["Violence as a tool", "Most violence is targeted, brief, and quiet because public statements draw Heat."],
          ["Cautious community", "People help because mutual failure is expensive, not because anyone has spare abundance."],
        ] },
        { type: "p", text: "The Verdant Core is the set of worlds the Engine actually defends. Risk is framed as urgent there. Aid arrives on time there. The Periphery exists so the Core never has to feel what continuity costs." },
        { type: "callout", tone: "engine", label: "How Abandonment Looks", text: "There is no announcement. Things simply stop growing: response windows widen, parts take longer to arrive, upgrades vanish from schedules. The Engine is already modeling your absence." },
        { type: "quote", text: "Life on the Periphery is not rebellion. It is staying functional under a ceiling you did not choose." },
        { type: "quote", text: "“We're not being saved. We're being phased out.” Every Gunslinger is born in that sentence." },
      ],
    },

    {
      id: "helios-reach",
      title: "The Helios Reach",
      section: "lore",
      lede: "A map of what is accounted for, not what is true.",
      blocks: [
        { type: "p", text: "The Helios Reach is the inhabited volume around the star Helios as the Consensus Interface Authority has chosen to weight it. Every priority value here is a CIA classification, not a Consensus Engine output: the Engine does not rank worlds, it models trajectories and adjusts conditions. The numbers are a human layer placed on top of that math to make it administrable, and therefore contested, periodically revised, and occasionally gamed. Read the table the way the Authority reads it: as a budget, not a judgment." },
        { type: "p", text: "Select a body to read its file. Ordered star-outward; the two Verdant Pairs bracket the Dry on either side, and the Fracture Ring closes the system past Hyperion." },
        { type: "heliosReach" },
        { type: "callout", tone: "cia", label: "Two Axes", text: "Continuity measures how much a world's function matters to the system. Population measures how protected its people are. They were never meant to be the same number. The Engine protects functions; the Authority is the layer that pretends it protects worlds." },
        { type: "p", text: "The Dry's continuity value is the single most-questioned entry in the table. A poorly terraformed desert buffer should not outrank raw resource extraction. It does, and the Authority has not explained the figure, exactly the shape a settlement gaming its inputs, or a stale number no one revised, would produce. There may be no one behind it at all." },
        { type: "callout", tone: "heat", label: "Closing Note", text: "The Reach does not collapse. It is administered. Worlds are not condemned; they are de-prioritized. People are not killed; they become inputs the system stops accounting for. The horror is not that someone is doing this, it is that the curtain has nothing behind it. Only math, and the rate at which things are allowed to keep working." },
      ],
    },

    {
      id: "atlas",
      title: "Atlas of The Dry",
      section: "lore",
      lede: "A buffer, built to absorb pressure rather than thrive.",
      blocks: [
        { type: "p", text: "What follows is a working reference for locations on The Dry and what they mean to the people who depend on them. Entries are organized by region. Treat every one as a starting condition, not a fixed state: develop, contradict, or discard anything that does not serve the table." },

        { type: "callout", tone: "engine", label: "Northern High Desert", text: "Pre-terraform desert with minimal stabilization and erratic signals. The Engine treats it as statistically irrelevant, so Heat rises slowly and consequences arrive late. That is neglect with a delay, not safety." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Black Step", "A seamless slab of dark stone that swallows light and signal. Carvings appear during stellar alignments and vanish before they can be documented. Draws quiet pilgrims and observers."],
          ["White Echo", "The Dry's first arcology, still powered and self-maintaining, its population simply gone with no bodies or signals. Sound carries impossibly far. Scavengers shelter here without stripping it."],
          ["Spinewatch", "An unofficial caravan watchtower that is never empty and never in charge of itself. Its crew shares what it sees, making it the region's most reliable intelligence node, and refuses to be controlled."],
        ] },

        { type: "callout", tone: "engine", label: "Northern Terraform Margin", text: "Where terraforming almost worked. Partial success is more unstable than clean failure. The Engine calls it a rounding error; the people living in it cannot." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["Cold Scar", "A twelve-kilometer strip that stays permanently, inexplicably cold. Crops fail far more often. Two edge settlements share a fragile water agreement that holds only while neither side tests it."],
        ] },

        { type: "callout", tone: "cia", label: "Central Interior Flats, The Spine Run", text: "The last region the Engine considers mostly relevant, kept alive by caravan economics and Heat. The Spine keeps movement linear. There are no shortcuts, only long ways around." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Watching Plain", "Empty terrain where travelers feel watched from all sides and Heat never rises. Even witnessed violence triggers no response. Used to move things through unlogged ground, for a price."],
          ["Stone Cross", "Abandoned religious settlement turned neutral ground. Violence here spikes Heat catastrophically, so no one fights; they talk, agree, or leave. The Crosskeeper families sell food, shelter, and discretion."],
          ["Kestrel Oasis", "The Dry's major oasis city, called Kestrel, The Hold, or Last Shade. Built around an early terraforming core, it matters because it learned how to stop growing before the Engine stopped trusting it."],
          ["Tithe", "An oasis that survives by taxing caravans at a steep, transparent, publicly posted rate. Refusal means exile. The Route Accounting Body enforces it by majority vote with no appeal."],
          ["Nine Palms", "Agricultural outpost around nine engineered palms long past their lifespan that keep producing. No one knows who maintains them, and they never fail while the Palm Watch is watching."],
          ["Harrow's Well", "A vertical settlement carved down a deep borehole. Falling is the leading cause of death and considered normal. Water-secure and defensible, but slow to enter or leave."],
          ["Low Sun", "A crater oasis in permanent twilight, known for mediators rather than lawmen. The Mediation House settles disputes for free but takes no sides and enforces nothing."],
          ["Redwater Reach", "An oasis on a failing desalination tower, water rationed by the hour. The tower reportedly runs better after executions, now timed to processing failures. The Water Council holds the schedule."],
        ] },
        { type: "callout", tone: "rust", label: "Kestrel Oasis, The City That Holds", text: "Kestrel is not prosperous. It is stable, and on The Dry that is enough to matter. Roughly forty thousand residents live inside concentric survival layers: the guarded Core Ring, the repaired Inner City, the caravan Fringe, and the Line where atmospheric stability visibly ends." },
        { type: "p", text: "Kestrel has no mayor. The Maintenance Conclave keeps the oasis alive, the Caravan Compact keeps routes moving, and the Sheriff keeps violence from becoming Heat. None rule alone. Each can collapse the city by overreaching." },
        { type: "p", text: "The Sheriff of Kestrel is a Gunslinger who stayed. Their mandate is simple: prevent escalation, contain violence, and protect infrastructure above all else. They are not elected. They are tolerated. If the Sheriff dies, Kestrel enters crisis within days." },
        { type: "table", widths: "160px 1fr", cols: ["Kestrel pressure", "How it appears in play"], rows: [
          ["Law and violence", "Duels are tolerated outside the Inner City. Killings near infrastructure bring severe retaliation. Justice is situational because survival is situational."],
          ["Economy", "Kestrel survives on caravan taxation, spare-part refurbishment, water and air contracts, and information brokerage. Its greatest export is reliability."],
          ["Engine attention", "The Engine still allocates maintenance windows and limited transit priority, but refuses expansion permissions. A spike in instability would throttle the city fast."],
          ["Open hooks", "The Sheriff may leave, a maintenance failure is being deprioritized, a caravan dispute threatens trade, and old records imply Kestrel was once marked for expansion."],
        ] },

        { type: "callout", tone: "rust", label: "Central Aeolian Belt, Old Spine", text: "Abandoned optimization. The wind here is leftover correction force from systems never properly decommissioned. The old route serves caravans bypassing something on the New Spine." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Breather", "Wind stops for hours or days, then returns harder, on no predictable schedule. Locals sell crossing-timing estimates and accept no responsibility for bad ones."],
          ["The Sunken Array", "A buried sensor field on reserve power, older than the records of any institution that could have built it, still detecting something below the crust. One person can read it, and will not."],
          ["Horizon Lock", "A sealed terraforming hub, doors fused, systems still running. No one agrees whether opening it would stabilize or doom the region, which has blocked every attempt."],
          ["Old Kestrel", "The original Kestrel site, half-buried and officially non-viable, still pinging on legacy frequencies. Home to people who prefer not to be accounted for."],
          ["Last Mile", "A settlement at a dead transit corridor where everyone is waiting for something different. It functions; the waiting is psychological and shapes every decision."],
          ["Glasswake", "An oasis on sand fused to black glass that scatters light and holds false heat signatures. Defensible once you learn to read the distortion. Residents tend to be people avoiding notice."],
          ["Amberline", "An oasis on the old spine between Old Kestrel and Glasswake, powered by a buried capacitor grid no one fully understands. The Grid Crew holds the real power: they can turn the lights off."],
        ] },

        { type: "callout", tone: "engine", label: "Southern Aeolian Belt, High Wastes Plateau", text: "High altitude, thin air, extreme wind. A prestige terraform that lost funding fast. The Engine still cares because of Iron Mesa's output, one of the few places Verdant World ships land." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Whisper Dunes", "Sand formations that emit low-frequency vibration and, over days, produce shared dreams with consistent elements. Tracked by an academic network that never meets in person."],
          ["The Pale Loom", "A subterranean growth of bone-white fiber that extends and retracts on no observable cycle. Samples decay within hours. No purpose, no marks, no organized interest."],
          ["Iron Mesa", "A fortified, officially neutral mining outpost, unofficially the most armed site in the belt. The Engine protects its output. The Mesa Extraction Authority is operational, not ideological."],
          ["Black Tin", "A scrap outpost around an intact, sealed orbital cargo pod that simply came down. The Sealed Interest works to keep it shut, since its mystery is what keeps the town relevant."],
        ] },

        { type: "callout", tone: "cia", label: "Eastern Badlands, Fault Canyon", text: "Geological instability scrambles signal fidelity, so the Engine treats the region as probabilistically noisy and weights it lightly." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Deep Choir", "A canyon of harmonic vibration resembling layered voices that, over days, synchronizes group heart rates. Its high-variance telemetry gives a local noise immunity like the Watching Plain."],
          ["Spinefall", "Collapsed Spine pylons forming a jagged canyon where gravity behaves slightly wrong. Used by traffic that prefers not to be tracked. Two operator groups share it without testing the arrangement."],
          ["Relay 7-K", "A skeleton-crewed CIA relay where advisories arrive first, sometimes altered. At least one crew member knows exactly why and has chosen not to stop it. The CIA monitors quietly."],
        ] },

        { type: "callout", tone: "engine", label: "Southern Desert Flats, Salt Flats", text: "Reflective salt flats that defeat navigation and depth perception. Crossings need guides or markers, and markers go missing." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Mirror Flats", "A salt desert that breaks compasses and depth perception past about thirty meters. Guides keep separate routes as advantage; one has been removing competitors' markers for years."],
          ["The Salt Yards", "Evaporated basins and rusting machinery from a failed extraction project where entire crews once vanished. Now off-the-books storage for several groups unaware of each other."],
        ] },

        { type: "callout", tone: "heat", label: "Southern Deep Desert", text: "The desert here is indifferent to your survival. Sandstorms, uncatalogued fauna, few returns with surplus." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Silent Geometry", "A field of impossibly angled stone shapes that no two observers map alike. The Engine flags it non-convergent and declines to model it. An environment to navigate, not a puzzle to solve."],
          ["Ash Spiral", "A slow-rotating column of fine ash roughly four kilometers across with no measurable cause. Scavengers work its perimeter for materials deposited from elsewhere, enduring reduced visibility and a disorienting low hum."],
        ] },

        { type: "callout", tone: "rust", label: "Western Rift Escarpment", text: "A colossal, unstable fault wall dropping into shadowed clefts that disrupt wind, light, and signal. False dusk arrives hours early." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Long Shade", "A formation casting a shadow longer and colder than any sun angle allows. Equipment ages faster inside it. People shelter there anyway; the cold beats the wind."],
        ] },

        { type: "callout", tone: "rust", label: "Hidden, Illegal, or Disputed", text: "Locations the Engine cannot fix in place or the CIA cannot confirm. They function precisely because they are hard to log." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["Null Point", "A place where Heat never rises, located differently by everyone who describes it, sometimes described as moving. Possibly many places, one place, or a durable rumor."],
          ["Gunmetal Row", "A black-market caravan city that assembles for trade windows and disperses before it can be mapped. Real, decades old, with no stable telemetry signature. Its coordinators find you, not the reverse."],
          ["The Ledger", "A hidden settlement surviving on falsified maintenance data tuned to pass Engine checks without drawing support or scrutiny. The CIA suspects it but cannot locate it."],
          ["Dusthook", "A refueling outpost that relocates every few years before becoming indispensable enough to be targeted. Run by a quiet third-generation family."],
        ] },

        { type: "callout", tone: "heat", label: "Classified", text: "Geolocation scrubbed from all accessible records." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Quiet Vault", "An underground facility rumored to hold unfiltered Engine telemetry, raw and unframed. Entry is called a death sentence, or worse. A campaign-length destination."],
        ] },

        { type: "quote", text: "All entries reflect starting conditions. GMs are authorized to develop, contradict, or discard any element that does not serve the table." },
      ],
    },

    {
      id: "annihilation-archive",
      title: "Annihilation Archive",
      section: "lore",
      lede: "The archive is mostly negative space.",
      blocks: [
        { type: "p", text: "There is no official list of annihilation events. There are missing corridors, scrubbed census continuities, transit schedules that skip coordinates, and old operators who stop talking when the telemetry gap is named. The profile is always the same: sudden total cessation of signal, no recovery phase, no refugee corridor, no follow-up governance." },
        { type: "callout", tone: "heat", label: "Shared Profile", text: "An annihilation event is not a battle and not a disaster response. It is what remains when containment becomes cheaper than explanation. The Engine neither confirms nor denies. Absence is the record." },
        { type: "table", widths: "150px 1fr", cols: ["Whispered case", "Field account"], rows: [
          ["The Virex Collapse", "Automation began reproducing governance faster than any jurisdiction could audit it. Telemetry flatlined in under six hours. Official records now describe a maintenance interruption."],
          ["The Pale Arc", "A migration corridor ceased to exist. Shipments, families, and jurisdictional claims vanished from the same week of records. The listed cause is structural instability."],
          ["The Quiet World", "Population never fell. Participation did. It remains in orbit, unreachable, still present in old maps and absent from current routing."],
        ] },
        { type: "p", text: "Survivors are rare and usually disbelieved. That is useful to the system. A survivor who cannot be believed is not a witness, only a pressure artifact." },
      ],
    },

    {
      id: "field-lexicon",
      title: "Field Lexicon",
      section: "lore",
      lede: "System nouns carry weight. Capitalize them when the table should feel the weight.",
      blocks: [
        { type: "p", text: "Use these terms consistently in play surfaces, handouts, and field notes. They are not flavor first. They are how the world classifies behavior." },
        { type: "table", widths: "160px 1fr", cols: ["Term", "Field meaning"], rows: [
          ["Heat", "Attention density: visibility, replicability, and narrative clarity."],
          ["Pressure Track", "A named local instability with thresholds and consequences."],
          ["Net Successes", "The whole exchange after both sides roll. This number decides control, cost, and force."],
          ["Hits / Wounds / Shock", "Capacity, state change, and collapse check. Not health in the heroic sense."],
          ["Grit", "The buffer between competence and injury, reduced by wounds and protected by hard choices."],
          ["Debt Tokens", "Owed survival. Help accepted now, claimed later."],
          ["Posse", "A temporary coalition of competence, tolerated while mobile and unbranded."],
          ["Vector", "An actor whose instability is spreading beyond the immediate problem."],
          ["Telemetry", "What the Engine believes instead of testimony."],
          ["Confidence", "The invisible load-bearing structure. Worlds are left when confidence cracks."],
          ["Throttle", "Quiet restraint instead of punishment. Less support, slower transit, higher thresholds."],
          ["Reclassification", "How abandonment becomes policy without being named as abandonment."],
          ["Propagation", "The only sin the system cannot tolerate."],
          ["Helios Reach", "The settled frame of play, including the Core, the Belt, the Periphery, and The Dry."],
        ] },
        { type: "mono", text: "CONSENSUS// LEXICON UPDATE\nPROPAGATION RISK IS NOT INTENT.\nCONFIDENCE LOSS IS NOT CASUALTY COUNT.\nTELEMETRY REMAINS THE RECORD." },
      ],
    },
  ],
};

export const CODEX: Codex = codexSchema.parse(raw);
