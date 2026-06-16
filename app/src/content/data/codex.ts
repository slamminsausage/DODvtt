import { codexSchema, type Codex } from "../schema/codex";

/**
 * The Field Codex, distilled from the V2 manuscript (Dead Orbit Decay, V2
 * canon). Seeded from ui_kits/field-codex/content.js. Validated at module load
 * so authoring mistakes surface immediately.
 */
const raw: Codex = {
  meta: {
    code: "FD-V2-001",
    title: "Core Manual",
    subtitle: "Field Document, Distributed to Active Gunslingers",
  },
  chapters: [
    {
      id: "premise",
      num: "00",
      title: "The Premise",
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
      id: "loop",
      num: "01",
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
        { type: "callout", tone: "rust", label: "Core Principle", text: "There are no safe rolls. Visibility carries risk equal to failure. Success without foresight becomes future pressure. The system remembers." },
      ],
    },
    {
      id: "gunslingers",
      num: "02",
      title: "Gunslingers & Posses",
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
      id: "creation",
      num: "03",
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

        { type: "p", text: "Step 4: Skills are grouped by the Characteristic that powers them, which sets your dice pool and tells the system how to classify your behavior. A trained skill rolls its Characteristic's dice plus 1d6. The Builder lists all thirty-six with descriptions." },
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
      id: "combat",
      num: "04",
      title: "Combat in the Periphery",
      lede: "Force is just advantage carried forward.",
      blocks: [
        { type: "p", text: "The exchange runs as a loop. Build both dice pools, roll and count successes, take the difference, read the outcome band, then apply force. The acting side defines the moment but never owns it: all rolls are opposed, and there are no unopposed actions." },
        { type: "p", text: "Acting pool: relevant Characteristic plus relevant Skill, plus modifiers from gear, positioning, and situational pressure, minus 1d6 per Wound. Opposition pool: a defensive skill (Evasion, Melee, and so on) or a system/NPC pool." },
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
          ["Wound effects", "−1d6 to all physical actions and −1 movement tier each. Removed from combat at 3 Wounds."],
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
      num: "05",
      title: "Heat & Escalation",
      lede: "Heat is not punishment. It is attention density.",
      blocks: [
        { type: "p", text: "Every action is evaluated less by severity than by visibility, replicability, and narrative clarity. A clean kill draws less Heat than a public mercy. A quiet theft draws less than a symbolic stand. Heat tracks deviation, nothing else, and it does not fall on its own." },
        { type: "heatLadder" },
        { type: "p", text: "As Heat rises the CIA intervenes indirectly: warnings through intermediaries, travel complications, asset freezes, quiet legal pressure. If it keeps rising, the situation is reclassified from local instability to propagation risk, and the IEM enters the model." },
        { type: "callout", tone: "heat", label: "Then the Mandate", text: "By the time the IEM is invoked, the question is no longer who is right. It is how quickly the disruption can be terminated. It is not vengeance. It is procedure." },
      ],
    },
    {
      id: "forces",
      num: "06",
      title: "The Three Forces",
      lede: "Not enemies. Constraints.",
      blocks: [
        { type: "p", text: "The Consensus Engine is not a mind, it is a lens. It correlates rather than thinks, reading infrastructure telemetry, resource flows, and population movement instead of events. It detects absence, disruption, and imbalance, then adjusts variables to minimize extinction risk. It cannot be convinced. Only surprised." },
        { type: "mono", text: "CONSENSUS// REGION: THE DRY, STATUS: UNRELIABLE\nRECOVERY P<0.06 · CONTAINMENT VALUE EXCEEDED" },
        { type: "p", text: "The Consensus Interface Authority exists to translate that math into something survivable. It collapses probability into policy and reframes abandonment as delay. It does not lie, it withholds certainty, because raw truth collapses confidence faster than any shortage. The Engine cannot be negotiated with. The CIA can." },
        { type: "callout", tone: "rust", label: "Advisory Language", text: "“Deferred” instead of denied. “Reassessment window” instead of deadline. “Local optimization” instead of systemic downgrade. Both versions are accurate. Only one keeps people working." },
        { type: "p", text: "The Interplanetary Enforcement Mandate is not an army, a police force, or an escalation, it is the termination of escalation as a concept. It has no face, no insignia, no confirmed chain of command. It is almost never deployed, because erasure creates signal. Its value is fear. When it acts, telemetry simply ends." },
        { type: "quote", text: "The Consensus Engine does not decide who lives or dies. It decides what the future can afford to remember." },
      ],
    },
    {
      id: "periphery",
      num: "07",
      title: "Life on the Periphery",
      lede: "The Periphery is not a place. It is a status.",
      blocks: [
        { type: "p", text: "A world becomes peripheral when it no longer justifies proactive protection but still absorbs enough risk to remain useful. Delayed response, partial visibility, conditional relevance. People here are not forgotten, they are accounted for at a discount." },
        { type: "p", text: "The Dry is a buffer world: population sink, labor buffer, political delay mechanism. It pushed terraforming past the model, reported differently, and the Engine flagged it unreliable, then throttled it. Stabilized, not supported. Maintained, not renewed. Its culture values one thing above all: competence." },
        { type: "p", text: "The Belt, the Fracture Ring, is an extraction zone with a human interface, classified as replaceable infrastructure. Habitats are temporary, safety margins calculated, workers interchangeable. People do not plan futures in the Belt. They plan exits." },
        { type: "callout", tone: "engine", label: "How Abandonment Looks", text: "There is no announcement. Things simply stop growing: response windows widen, parts take longer to arrive, upgrades vanish from schedules. The Engine is already modeling your absence." },
        { type: "quote", text: "“We're not being saved. We're being phased out.” Every Gunslinger is born in that sentence." },
      ],
    },
    {
      id: "debt",
      num: "08",
      title: "Debt & Consequences",
      lede: "Obligation is the only currency that compounds.",
      blocks: [
        { type: "p", text: "Debt Tokens are the Posse's shared resource, accumulated obligation, the weight of things done and things owed. Spend them to bend an outcome; carry too many and they bend you." },
        { type: "p", text: "Debt is never erased, only transferred. The Engine keeps a ledger longer than any human memory. What you borrow on The Dry is collected somewhere you have not been yet." },
        { type: "callout", tone: "engine", label: "Field Note", text: "A Posse that refuses all Debt dies clean and early. A Posse that takes all offered Debt dies owned. The work is in the middle." },
      ],
    },
    {
      id: "atlas",
      num: "09",
      title: "Atlas of The Dry",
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
          ["Tithe", "An oasis that survives by taxing caravans at a steep, transparent, publicly posted rate. Refusal means exile. The Route Accounting Body enforces it by majority vote with no appeal."],
          ["Nine Palms", "Agricultural outpost around nine engineered palms long past their lifespan that keep producing. No one knows who maintains them, and they never fail while the Palm Watch is watching."],
          ["Harrow's Well", "A vertical settlement carved down a deep borehole. Falling is the leading cause of death and considered normal. Water-secure and defensible, but slow to enter or leave."],
          ["Low Sun", "A crater oasis in permanent twilight, known for mediators rather than lawmen. The Mediation House settles disputes for free but takes no sides and enforces nothing."],
          ["Redwater Reach", "An oasis on a failing desalination tower, water rationed by the hour. The tower reportedly runs better after executions, now timed to processing failures. The Water Council holds the schedule."],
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
        ] },

        { type: "callout", tone: "cia", label: "Eastern Badlands, Fault Canyon", text: "Geological instability scrambles signal fidelity, so the Engine treats the region as probabilistically noisy and weights it lightly." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Deep Choir", "A canyon of harmonic vibration resembling layered voices that, over days, synchronizes group heart rates. Its high-variance telemetry gives a local noise immunity like the Watching Plain."],
          ["Spinefall", "Collapsed Spine pylons forming a jagged canyon where gravity behaves slightly wrong. Used by traffic that prefers not to be tracked. Two operator groups share it without testing the arrangement."],
          ["Relay 7-K", "A skeleton-crewed CIA relay where advisories arrive first, sometimes altered. At least one crew member knows exactly why and has chosen not to stop it. The CIA monitors quietly."],
        ] },

        { type: "callout", tone: "engine", label: "Northern Deep Desert, Salt Flats", text: "Reflective salt flats that defeat navigation and depth perception. Crossings need guides or markers, and markers go missing." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Mirror Flats", "A salt desert that breaks compasses and depth perception past about thirty meters. Guides keep separate routes as advantage; one has been removing competitors' markers for years."],
          ["The Salt Yards", "Evaporated basins and rusting machinery from a failed extraction project where entire crews once vanished. Now off-the-books storage for several groups unaware of each other."],
          ["Black Tin", "A scrap outpost around an intact, sealed orbital cargo pod that simply came down. The Sealed Interest works to keep it shut, since its mystery is what keeps the town relevant."],
        ] },

        { type: "callout", tone: "heat", label: "Southern Deep Desert", text: "The desert here is indifferent to your survival. Sandstorms, uncatalogued fauna, few returns with surplus." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["The Silent Geometry", "A field of impossibly angled stone shapes that no two observers map alike. The Engine flags it non-convergent and declines to model it. An environment to navigate, not a puzzle to solve."],
        ] },

        { type: "callout", tone: "heat", label: "Southern Volcanic Drift", text: "A slow tectonic scar bleeding heat through abandoned stabilization pylons. The ground is never fully solid. The Engine calls it energetically inefficient." },
        { type: "table", widths: "150px 1fr", cols: ["Location", "What it is, why it matters"], rows: [
          ["Ash Spiral", "A rotating column of ash about forty meters across with no measurable cause. Scavengers work its perimeter for materials deposited from elsewhere, tolerating the disorienting low hum."],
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
  ],
};

export const CODEX: Codex = codexSchema.parse(raw);
