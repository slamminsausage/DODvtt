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
        { type: "p", text: "Six Characteristics define innate capacity. Each starts at 12, an average competent adult, worth 2d6. Every +6 points adds +1d6; dropping below a multiple of six loses dice the same way. Point buy: 72 points across six stats (max 18, min 6). Random: roll 4d6 per stat and keep the raw score." },
        { type: "table", widths: "70px 1fr", cols: ["Stat", "What the Engine reads it as"], rows: [
          ["INT", "Forecasting ability and systems awareness. Structure-aware individuals are logged."],
          ["WIL", "Stability under stress, or refusal to comply."],
          ["STR", "Capacity for physical enforcement. Fast resolutions, long-term Heat."],
          ["AGI", "Survivability and tactical threat. The system hates “not caught.”"],
          ["CHA", "Propagation potential. Stories travel."],
          ["TEC", "Infrastructure leverage, tolerated until it isn't."],
        ] },
        { type: "p", text: "Centuries of divergent living conditions split humanity into lineages. The average lineage on The Dry is Baseline or Tender; being a pressure-release valve, it receives every other lineage down the well often." },
        { type: "table", widths: "200px 1fr 1fr", cols: ["Lineage", "Trait", "Flaw"], rows: [
          ["Baseline Human", "Adaptable, socially neutral, unoptimized", "No inherent traits"],
          ["Voidborn, “Drifters”", "Zero-G Native: +1d6 AGI rolls", "Gravity Fragility: −2 Grit planetside"],
          ["Heavyworld, “Gravs”", "Reinforced Frame: +2 Grit against a Wound", "Slow Mass: −2m move, −1d6 long travel"],
          ["Terraformer, “Tenders”", "Systems Intuition: +1d6 infrastructure Repair / Engineering", "Rigidity Under Chaos: −1d6 first WIL roll in disorder"],
          ["Augmented, “Spliced”", "Interface Compatible: +1d6 one Technical skill", "Maintenance Dependent: −1d6 TEC after a Serious Wound until repaired"],
          ["Longevist, “Longcount”", "Deep Recall: +1d6 Academics, Investigation, or Esoteric", "Psychological Drift: −1d6 social for the scene after a failed WIL roll"],
        ] },
        { type: "callout", tone: "rust", label: "GM Note", text: "A balanced 12-across character is the recommended start. This game is not about winning. It is about surviving a system that bears down harder the harder you try to win." },
      ],
    },
    {
      id: "combat",
      num: "04",
      title: "Combat in the Periphery",
      lede: "Force is just advantage carried forward.",
      blocks: [
        { type: "p", text: "All rolls are opposed; there are no unopposed actions. There are no secondary damage rolls, damage in Hits equals Net Successes, and criticals scale non-linearly once resistance collapses." },
        { type: "table", widths: "160px 1fr", cols: ["System", "Rule"], rows: [
          ["Hits", "⌊(STR + WIL) ÷ 3⌋. A capacity, not health, how long structure holds under pressure."],
          ["Wound", "Damage ≥ current Hits → 1 Wound (never more than one per attack). Hits reset to the current ceiling."],
          ["Wound effects", "−1d6 to physical actions, −1 movement tier, max Hits −25% each. Out of combat at 3 Wounds."],
          ["Shock Check", "WIL vs the triggering attack. Fail: Shocked. Fail by 3+: Dropped."],
          ["Recovery", "Stims and rest restore Hits. Wounds need long-term care, and may leave complications."],
        ] },
        { type: "p", text: "Each turn: 1 Major and 1 Minor action, in any order. Base movement is 6 squares, +2 per 6 AGI over 12. Sprint (Major + Minor) doubles movement but forbids attacking; Run & Gun takes −1d6 to the attack; leaving cover without sprinting leaves you Exposed at −1d6 to defense." },
        { type: "callout", tone: "heat", label: "Heat from Violence", text: "If a Wound is public, witnessed, or leaves evidence: +1 Heat to the region. Recovery stabilizes. It never restores what was lost." },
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
