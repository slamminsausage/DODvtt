import { lineageSchema, type Lineage } from "../schema/world";
import { z } from "zod";

/** The six Lineages (Field Codex ch.03). Seeded from the manuscript digest. */
const raw: Lineage[] = [
  { id: "baseline", name: "Baseline Human", trait: "Adaptable, socially neutral, unoptimized.", flaw: "No inherent traits." },
  { id: "voidborn", name: "Voidborn", nickname: "Drifters", trait: "Zero-G Native: +1d6 AGI rolls.", flaw: "Gravity Fragility: −2 Grit planetside." },
  { id: "heavyworld", name: "Heavyworld", nickname: "Gravs", trait: "Reinforced Frame: +2 Grit against a Wound.", flaw: "Slow Mass: −2m move, −1d6 long travel." },
  { id: "terraformer", name: "Terraformer", nickname: "Tenders", trait: "Systems Intuition: +1d6 infrastructure Repair / Engineering.", flaw: "Rigidity Under Chaos: −1d6 first WIL roll in disorder." },
  { id: "augmented", name: "Augmented", nickname: "Spliced", trait: "Interface Compatible: +1d6 one Technical skill.", flaw: "Maintenance Dependent: −1d6 TEC after a Serious Wound until repaired." },
  { id: "longevist", name: "Longevist", nickname: "Longcount", trait: "Deep Recall: +1d6 Academics, Investigation, or Esoteric.", flaw: "Psychological Drift: −1d6 social for the scene after a failed WIL roll." },
];

export const LINEAGES: Lineage[] = z.array(lineageSchema).parse(raw);
