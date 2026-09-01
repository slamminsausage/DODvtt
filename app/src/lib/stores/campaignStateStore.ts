import { create } from "zustand";
import { persist } from "zustand/middleware";
import { newSettlement, newFaction, type SettlementProfile, type FactionProfile } from "@/game/campaign";

/**
 * Campaign State (Chapter 19), kept local to the GM. Settlements and factions
 * are living records the GM edits between and during sessions. Seeded with
 * Kestrel Oasis and its three powers so the console opens with a worked example;
 * everything is editable and removable.
 */
interface CampaignState {
  settlements: SettlementProfile[];
  factions: FactionProfile[];
  addSettlement: () => string;
  updateSettlement: (id: string, patch: Partial<SettlementProfile>) => void;
  removeSettlement: (id: string) => void;
  addFaction: () => string;
  updateFaction: (id: string, patch: Partial<FactionProfile>) => void;
  removeFaction: (id: string) => void;
  reset: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 10);

const SEED_SETTLEMENTS: SettlementProfile[] = [
  newSettlement("seed-kestrel", {
    name: "Kestrel Oasis",
    region: "cif",
    scale: "hub",
    purpose: "The city that holds. Survives by refusing to grow; its terraform core keeps forty thousand alive.",
    systems: ["Water", "Trade access", "Security"],
    doctrine: "Dominant Pragmatic, Tolerated Pacifist, Rejected Apex.",
    need: "The Sheriff's mandate is fraying and a water fault is being deprioritized.",
    withoutIntervention: "A maintenance failure or a Conclave-Compact standoff tips the oasis into crisis within days.",
    notes: "No mayor. The Maintenance Conclave, the Caravan Compact, and the Sheriff share authority; none rule alone.",
  }),
];

const SEED_FACTIONS: FactionProfile[] = [
  newFaction("seed-conclave", {
    name: "Maintenance Conclave",
    scale: "regional",
    goal: "Keep the oasis alive; preserve the terraform core above all.",
    objective: "Ration water before the stability track fills.",
    resources: "Control of water, air, and power infrastructure; technical crews.",
    methods: "Access control, rationing, quiet triage of what gets repaired.",
    limit: "Cannot rule by force; loses legitimacy if it lets people die visibly.",
    relationship: "transactional",
    nextMove: "Enforce martial access to a failing system if pushed.",
    publicFace: "Stewards of the terraform core, acting on technical necessity alone.",
    hiddenAgenda: "Wants the water fault left unrepaired long enough that rationing authority becomes permanent.",
    notes: "Can collapse Kestrel by overreaching.",
  }),
  newFaction("seed-compact", {
    name: "Caravan Compact",
    scale: "regional",
    goal: "Keep the routes moving and the taxes flowing.",
    objective: "Resolve a caravan dispute before trade stalls.",
    resources: "Caravan crews, route rights, the tax revenue Kestrel runs on.",
    methods: "Tariffs, embargoes, suspending outbound routes.",
    limit: "Depends on Conclave water and Sheriff order to operate.",
    relationship: "transactional",
    nextMove: "Suspend outbound routes if water rationing hits 60%.",
    publicFace: "Neutral carriers who keep the region fed and take no side.",
    hiddenAgenda: "Quietly buying up route rights so a future embargo cannot be routed around.",
    notes: "Can collapse Kestrel by overreaching.",
  }),
  newFaction("seed-sheriff", {
    name: "The Sheriff of Kestrel",
    scale: "local",
    goal: "Prevent escalation, contain violence, protect infrastructure above all.",
    objective: "Keep one dispute from becoming Heat.",
    resources: "A Gunslinger's authority; the city's tolerance, not its vote.",
    methods: "Presence, de-escalation, decisive force as a last resort.",
    limit: "Not elected, only tolerated; if the Sheriff dies, Kestrel enters crisis within days.",
    relationship: "cooperative",
    nextMove: "Leave, or draw a hard line that forces the Posse to choose a side.",
    publicFace: "The city's peace, held by one person's presence.",
    hiddenAgenda: "Looking for a successor, and testing the Posse for it without saying so.",
    notes: "A Gunslinger who stayed.",
  }),
];

export const useCampaignStateStore = create<CampaignState>()(
  persist(
    (set) => ({
      settlements: SEED_SETTLEMENTS,
      factions: SEED_FACTIONS,
      addSettlement: () => {
        const id = uid();
        set((s) => ({ settlements: [...s.settlements, newSettlement(id)] }));
        return id;
      },
      updateSettlement: (id, patch) =>
        set((s) => ({ settlements: s.settlements.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeSettlement: (id) => set((s) => ({ settlements: s.settlements.filter((x) => x.id !== id) })),
      addFaction: () => {
        const id = uid();
        set((s) => ({ factions: [...s.factions, newFaction(id)] }));
        return id;
      },
      updateFaction: (id, patch) =>
        set((s) => ({ factions: s.factions.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      removeFaction: (id) => set((s) => ({ factions: s.factions.filter((x) => x.id !== id) })),
      reset: () => set({ settlements: SEED_SETTLEMENTS, factions: SEED_FACTIONS }),
    }),
    {
      name: "dod-campaign-state-v1",
      version: 1,
      migrate: (persisted: unknown, version: number) => {
        const s = (persisted ?? {}) as { factions?: Partial<FactionProfile>[] };
        // v1 split a faction's stated position from what it is actually doing.
        // Older records have neither field; blank them so the editor stays controlled.
        if (version < 1 && Array.isArray(s.factions)) {
          s.factions = s.factions.map((f) => ({ ...f, publicFace: f.publicFace ?? "", hiddenAgenda: f.hiddenAgenda ?? "" }));
        }
        return s as unknown as CampaignState;
      },
    },
  ),
);
