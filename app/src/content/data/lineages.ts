import { lineageSchema, type Lineage } from "../schema/world";
import { z } from "zod";

/** The six Lineages (Field Codex ch.03). Seeded from the manuscript digest. */
const raw: Lineage[] = [
  { id: "baseline", name: "Baseline Human", origin: "Unoptimized stock. In a system built for optimization, being unoptimized is sometimes an advantage.", trait: "Adaptable, socially neutral, unoptimized.", flaw: "No inherent traits." },
  { id: "voidborn", name: "Voidborn", nickname: "Drifters", origin: "Descended from long-term orbital habitats and ship populations, shaped for low gravity, radiation, and confined mechanical life. They were not meant to live on planets.", trait: "Zero-G Native: +1d6 AGI rolls.", flaw: "Gravity Fragility: −2 Grit planetside, and failed STR or Endurance rolls fatigue them faster." },
  { id: "heavyworld", name: "Heavyworld", nickname: "Gravs", origin: "Adapted for high-gravity colonization, with dense musculature and reinforced skeletons built to survive crushing planetary loads.", trait: "Reinforced Frame: +2 Grit when about to take a Wound; if that prevents the Wound, set Grit to 1.", flaw: "Slow Mass: −2m move, −1d6 long-distance travel checks." },
  { id: "terraformer", name: "Terraformer", nickname: "Tenders", origin: "Engineered to manage planetary systems and environmental stabilization. The Consensus Engine finds them useful, to a point.", trait: "Systems Intuition: +1d6 Repair or Engineering on large-scale infrastructure or environmental systems.", flaw: "Rigidity Under Chaos: −1d6 to the first WIL roll each scene of riot, open battle, or uncontrolled disorder." },
  { id: "augmented", name: "Augmented", nickname: "Spliced", origin: "Reliant on cybernetic integration, from injury, labor necessity, or legacy augmentation programs. Partly machine, and dependent on it.", trait: "Interface Compatible: +1d6 to one chosen Technical skill (Computers, Modding, or Infiltration).", flaw: "Maintenance Dependent: after a Serious Wound, operate at −1d6 to TEC until repaired by a mechanic, proper equipment, or a TEC roll." },
  { id: "longevist", name: "Longevist", nickname: "Longcount", origin: "Descended from life-extension and cognitive preservation programs, meant to steward civilization across generations. The Engine knows they know too much.", trait: "Deep Recall: +1d6 to Academics, Investigation, or Esoteric.", flaw: "Psychological Drift: after a failed WIL roll, −1d6 to social interactions for the rest of the scene as old memories intrude." },
];

export const LINEAGES: Lineage[] = z.array(lineageSchema).parse(raw);
