import { codexSchema, type Codex } from "../schema/codex";

/**
 * The Field Codex — distilled from the V2 manuscript (Dead Orbit Decay, V2
 * canon). Seeded from ui_kits/field-codex/content.js. Validated at module load
 * so authoring mistakes surface immediately.
 */
const raw: Codex = {
  meta: {
    code: "FD-V2-001",
    title: "Core Manual",
    subtitle: "Field Document — Distributed to Active Gunslingers",
  },
  chapters: [
    {
      id: "premise",
      num: "00",
      title: "The Premise",
      lede: "The universe is not collapsing. It is calibrated.",
      blocks: [
        { type: "p", text: "Dead Orbit Decay is a game about acting inside systems that function correctly and no longer notice you as a person. The universe is efficient, and it has already decided how much of you it can afford to keep alive. You are not anomalies. You are edge cases — tolerated until you are no longer cheaper than the alternative." },
        { type: "p", text: "You play Gunslingers: people who move faster than process, who resolve situations before they turn into reports for the Consensus Engine, who survive in the narrowing gap between acceptable risk and corrective action." },
        { type: "callout", tone: "engine", label: "The Three Forces", text: "The Consensus Engine sets survival limits. The CIA interprets, delays, and reframes outcomes. The IEM defines the ceiling no one wants to touch. They are not enemies to defeat. They are constraints to operate under." },
        { type: "p", text: "This is not a power fantasy and not a rebellion simulator. Violence works, and it works immediately — which is why it creates problems faster than it solves them. The objective is not to win. It is to last long enough to matter on the terms you chose before they were narrowed for you." },
        { type: "quote", text: "The Engine may be indifferent, benevolent, malevolent, or nonexistent. Ambiguity is deliberate. No two tables should emerge with the same answers — only the same pressures." },
      ],
    },
    {
      id: "loop",
      num: "01",
      title: "The Golden Loop",
      lede: "How intent enters the system, and how the system answers back.",
      blocks: [
        { type: "p", text: "Declare intent: state what you want to be true when the dust settles — concrete, testable, framed around outcome rather than technique. If the intent carries no risk and no meaningful consequence, it resolves without a roll." },
        { type: "p", text: "Build the pools: a relevant Characteristic plus a relevant Skill plus modifiers from gear, leverage, position, or preparation. Every six points in a used Characteristic or Skill is worth 1d6. The GM builds an opposition pool — not an adversary trying to win, but the weight of the world resisting change." },
        { type: "diceLegend" },
        { type: "table", widths: "150px 1fr", cols: ["Net Successes", "Outcome"], rows: [
          ["−3 or worse", "Catastrophic failure. Failure compounds instead of stopping."],
          ["−1 to −2", "Failure — escalation, loss, or both."],
          ["0", "Success with cost. The Engine takes notice."],
          ["+1 to +2", "Success."],
          ["+3 or more", "Critical — each further +3 raises the tier."],
        ] },
        { type: "p", text: "Then the systems move. Heat records visibility — how noticeable the action was, not whether it was justified. Pressure records local instability — problems postponed, mishandled, or half-resolved. Resources are spent or acquired: Debt Tokens, degraded gear, injury. Survival extracts payment, often in forms that do not return." },
        { type: "callout", tone: "rust", label: "Core Principle", text: "There are no safe rolls. Visibility carries risk equal to failure. Success without foresight becomes future pressure. The system remembers." },
      ],
    },
    {
      id: "gunslingers",
      num: "02",
      title: "Gunslingers & Posses",
      lede: "Systems preserve the future. Gunslingers preserve the moment.",
      blocks: [
        { type: "p", text: "A Gunslinger is not defined by a weapon. They are defined by motion under constraint — hired because law moves too slowly, authority only applies sometimes, and waiting costs more than action. Gunslingers are not rare. They are filtered: by Heat, by scarcity, by backlash, by enforcement. Longevity is what makes a Gunslinger dangerous." },
        { type: "callout", tone: "rust", label: "The Unspoken Laws", text: "Gunslingers do not build movements. Gunslingers do not leave manifestos. Gunslingers do not remain to be thanked. Resolve the problem, take what is owed, and exit — or die." },
        { type: "p", text: "When formal law is delayed, absent, or selective, arbitration becomes the practical substitute — and Gunslingers are its mobile enforcement. Most arbitration follows a known ladder. Skipping steps raises Heat. Dragging them out erodes confidence." },
        { type: "steps", items: [
          { t: "Mediation", d: "Hear both sides briefly if time allows. Truth is secondary to stability." },
          { t: "Duel", d: "Reduce the conflict to one contained confrontation. One conflict, one outcome." },
          { t: "Enforcement", d: "Apply the result visibly enough to prevent reopening — never enough to become a symbol." },
        ] },
        { type: "p", text: "No one survives the Periphery alone indefinitely. A Posse is not a gang — it is a temporary coalition of competence, bound by contract, necessity, mutual risk, and shared exits. Posses are tolerated while they remain mobile, transactional, and unbranded. The moment a Posse becomes an entity rather than a function, tolerance collapses." },
        { type: "callout", tone: "engine", label: "Tolerated Anomaly", text: "The system tolerates action. It does not tolerate momentum. A single decisive act is survivable. A pattern is addressed." },
      ],
    },
    {
      id: "creation",
      num: "03",
      title: "Creating a Gunslinger",
      lede: "You are not building a hero. You are selecting a liability.",
      blocks: [
        { type: "p", text: "Six Characteristics define innate capacity. Each starts at 12 — an average competent adult — worth 2d6. Every +6 points adds +1d6; dropping below a multiple of six loses dice the same way. Point buy: 72 points across six stats (max 18, min 6). Random: roll 4d6 per stat and keep the raw score." },
        { type: "table", widths: "70px 1fr", cols: ["Stat", "What the Engine reads it as"], rows: [
          ["INT", "Forecasting ability and systems awareness. Structure-aware individuals are logged."],
          ["WIL", "Stability under stress — or refusal to comply."],
          ["STR", "Capacity for physical enforcement. Fast resolutions, long-term Heat."],
          ["AGI", "Survivability and tactical threat. The system hates “not caught.”"],
          ["CHA", "Propagation potential. Stories travel."],
          ["TEC", "Infrastructure leverage — tolerated until it isn't."],
        ] },
        { type: "p", text: "Centuries of divergent living conditions split humanity into lineages. The average lineage on The Dry is Baseline or Tender; being a pressure-release valve, it receives every other lineage down the well often." },
        { type: "table", widths: "200px 1fr 1fr", cols: ["Lineage", "Trait", "Flaw"], rows: [
          ["Baseline Human", "Adaptable, socially neutral, unoptimized", "No inherent traits"],
          ["Voidborn — “Drifters”", "Zero-G Native: +1d6 AGI rolls", "Gravity Fragility: −2 Grit planetside"],
          ["Heavyworld — “Gravs”", "Reinforced Frame: +2 Grit against a Wound", "Slow Mass: −2m move, −1d6 long travel"],
          ["Terraformer — “Tenders”", "Systems Intuition: +1d6 infrastructure Repair / Engineering", "Rigidity Under Chaos: −1d6 first WIL roll in disorder"],
          ["Augmented — “Spliced”", "Interface Compatible: +1d6 one Technical skill", "Maintenance Dependent: −1d6 TEC after a Serious Wound until repaired"],
          ["Longevist — “Longcount”", "Deep Recall: +1d6 Academics, Investigation, or Esoteric", "Psychological Drift: −1d6 social for the scene after a failed WIL roll"],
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
        { type: "p", text: "All rolls are opposed; there are no unopposed actions. There are no secondary damage rolls — damage in Hits equals Net Successes, and criticals scale non-linearly once resistance collapses." },
        { type: "table", widths: "160px 1fr", cols: ["System", "Rule"], rows: [
          ["Hits", "⌊(STR + WIL) ÷ 3⌋. A capacity, not health — how long structure holds under pressure."],
          ["Wound", "Damage ≥ current Hits → 1 Wound (never more than one per attack). Hits reset to the current ceiling."],
          ["Wound effects", "−1d6 to physical actions, −1 movement tier, max Hits −25% each. Out of combat at 3 Wounds."],
          ["Shock Check", "WIL vs the triggering attack. Fail: Shocked. Fail by 3+: Dropped."],
          ["Recovery", "Stims and rest restore Hits. Wounds need long-term care — and may leave complications."],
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
        { type: "p", text: "Every action is evaluated less by severity than by visibility, replicability, and narrative clarity. A clean kill draws less Heat than a public mercy. A quiet theft draws less than a symbolic stand. Heat tracks deviation — nothing else — and it does not fall on its own." },
        { type: "heatLadder" },
        { type: "p", text: "As Heat rises the CIA intervenes indirectly: warnings through intermediaries, travel complications, asset freezes, quiet legal pressure. If it keeps rising, the situation is reclassified from local instability to propagation risk — and the IEM enters the model." },
        { type: "callout", tone: "heat", label: "Then the Mandate", text: "By the time the IEM is invoked, the question is no longer who is right. It is how quickly the disruption can be terminated. It is not vengeance. It is procedure." },
      ],
    },
    {
      id: "forces",
      num: "06",
      title: "The Three Forces",
      lede: "Not enemies. Constraints.",
      blocks: [
        { type: "p", text: "The Consensus Engine is not a mind — it is a lens. It correlates rather than thinks, reading infrastructure telemetry, resource flows, and population movement instead of events. It detects absence, disruption, and imbalance, then adjusts variables to minimize extinction risk. It cannot be convinced. Only surprised." },
        { type: "mono", text: "CONSENSUS// REGION: THE DRY — STATUS: UNRELIABLE\nRECOVERY P<0.06 · CONTAINMENT VALUE EXCEEDED" },
        { type: "p", text: "The Consensus Interface Authority exists to translate that math into something survivable. It collapses probability into policy and reframes abandonment as delay. It does not lie — it withholds certainty, because raw truth collapses confidence faster than any shortage. The Engine cannot be negotiated with. The CIA can." },
        { type: "callout", tone: "rust", label: "Advisory Language", text: "“Deferred” instead of denied. “Reassessment window” instead of deadline. “Local optimization” instead of systemic downgrade. Both versions are accurate. Only one keeps people working." },
        { type: "p", text: "The Interplanetary Enforcement Mandate is not an army, a police force, or an escalation — it is the termination of escalation as a concept. It has no face, no insignia, no confirmed chain of command. It is almost never deployed, because erasure creates signal. Its value is fear. When it acts, telemetry simply ends." },
        { type: "quote", text: "The Consensus Engine does not decide who lives or dies. It decides what the future can afford to remember." },
      ],
    },
    {
      id: "periphery",
      num: "07",
      title: "Life on the Periphery",
      lede: "The Periphery is not a place. It is a status.",
      blocks: [
        { type: "p", text: "A world becomes peripheral when it no longer justifies proactive protection but still absorbs enough risk to remain useful. Delayed response, partial visibility, conditional relevance. People here are not forgotten — they are accounted for at a discount." },
        { type: "p", text: "The Dry is a buffer world: population sink, labor buffer, political delay mechanism. It pushed terraforming past the model, reported differently, and the Engine flagged it unreliable — then throttled it. Stabilized, not supported. Maintained, not renewed. Its culture values one thing above all: competence." },
        { type: "p", text: "The Belt — the Fracture Ring — is an extraction zone with a human interface, classified as replaceable infrastructure. Habitats are temporary, safety margins calculated, workers interchangeable. People do not plan futures in the Belt. They plan exits." },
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
        { type: "p", text: "Debt Tokens are the Posse's shared resource — accumulated obligation, the weight of things done and things owed. Spend them to bend an outcome; carry too many and they bend you." },
        { type: "p", text: "Debt is never erased, only transferred. The Engine keeps a ledger longer than any human memory. What you borrow on The Dry is collected somewhere you have not been yet." },
        { type: "callout", tone: "engine", label: "Field Note", text: "A Posse that refuses all Debt dies clean and early. A Posse that takes all offered Debt dies owned. The work is in the middle." },
      ],
    },
  ],
};

export const CODEX: Codex = codexSchema.parse(raw);
