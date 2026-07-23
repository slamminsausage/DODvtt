/**
 * Vehicles and mounts (Core Rulebook, Chapter 9). Machines use Hull and the
 * condition ladder; living mounts use Grit and Wounds by grade. These are the
 * Posse-scale transport profiles, drop-in for the Hull tracker and pursuit.
 */
export type VehicleKind = "vehicle" | "machineMount" | "livingMount";

export interface VehicleProfile {
  id: string;
  name: string;
  kind: VehicleKind;
  speed: number;
  handling: string;
  mass?: "Light" | "Medium" | "Heavy" | "Massive";
  /** Machines: Hull + Armor. */
  hull?: number;
  armor?: number;
  /** Living mounts: Grit + Wound grade (1 pack / 2 riding / 3 war). */
  grit?: number;
  wounds?: number;
  range?: number;
  seats?: string;
  cargo?: string;
  hardpoints?: string;
  modules?: string;
  /** Living mounts: carry + endurance in travel legs. */
  carry?: string;
  endurance?: string;
  price: string;
  avail: string;
  traits: string;
}

export const VEHICLE_PROFILES: VehicleProfile[] = [
  // ---- Ground vehicles ----
  { id: "stripped-dirt-runner", name: "Stripped Dirt Runner", kind: "vehicle", speed: 9, handling: "+1d6", mass: "Light", hull: 7, armor: 0, range: 3, seats: "1", cargo: "0", hardpoints: "None", modules: "0", price: "700 SU", avail: "Scarce", traits: "Open frame, no occupant cover. Worn-to-Functional repairs need only a Basic Field Toolkit; open systems are vulnerable to dust and targeted fire." },
  { id: "sand-bike", name: "Sand Bike", kind: "vehicle", speed: 10, handling: "+1d6", mass: "Light", hull: 8, armor: 0, range: 4, seats: "1", cargo: "0", hardpoints: "None", modules: "0", price: "1,400 SU", avail: "Scarce", traits: "Fast, loud pan runner. No cover. Treats deep rubble, dune walls, and tight interiors as severe terrain." },
  { id: "utility-runabout", name: "Utility Runabout", kind: "vehicle", speed: 8, handling: "+0", mass: "Medium", hull: 10, armor: 1, range: 5, seats: "4", cargo: "2", hardpoints: "1 Light", modules: "1", price: "2,800 SU", avail: "Scarce", traits: "Enclosed cab (occupants gain 1d6 opposition) with an exposed flatbed. Accepts one light hardpoint and one module." },
  { id: "skiff", name: "Skiff", kind: "vehicle", speed: 12, handling: "+1d6", mass: "Medium", hull: 8, armor: 0, range: 4, seats: "3", cargo: "1", hardpoints: "1 Light", modules: "0", price: "6,500 SU", avail: "Controlled", traits: "Ground-effect flatland skimmer. No cover; highly visible. Rubble, steep dunes, and dense streets cap Speed at 4 or block the route." },
  { id: "sand-crawler", name: "Sand Crawler", kind: "vehicle", speed: 6, handling: "+0", mass: "Heavy", hull: 14, armor: 2, range: 8, seats: "8", cargo: "6", hardpoints: "2 Light or 1 Heavy", modules: "2", price: "9,000 SU", avail: "Controlled", traits: "Tracked all-terrain workhorse. Ignores ordinary difficult terrain; enclosed sections give 1d6 occupant opposition." },
  { id: "salvage-rig", name: "Salvage Rig", kind: "vehicle", speed: 5, handling: "-1d6", mass: "Heavy", hull: 16, armor: 2, range: 7, seats: "6", cargo: "8", hardpoints: "1 Light", modules: "3 (Workshop + Crane installed)", price: "11,000 SU", avail: "Controlled", traits: "Mobile workshop. Included Workshop Bay + Salvage Crane occupy two of three module slots; the crane moves a Cargo Load with one operator." },
  { id: "armored-transit-crawler", name: "Armored Transit Crawler", kind: "vehicle", speed: 5, handling: "-1d6", mass: "Heavy", hull: 18, armor: 3, range: 6, seats: "10", cargo: "2", hardpoints: "2 Light or 1 Heavy", modules: "2", price: "14,000 SU", avail: "Controlled", traits: "Sealed personnel carrier. Armored compartment gives 2d6 occupant opposition and seals against dust, smoke, and unstable atmosphere while Functional." },
  { id: "caravan-hauler", name: "Caravan Hauler", kind: "vehicle", speed: 4, handling: "-1d6", mass: "Massive", hull: 20, armor: 3, range: 10, seats: "12 + quarters", cargo: "12", hardpoints: "2 Heavy", modules: "5 (Quarters, Water, Workshop installed)", price: "20,000 SU", avail: "Controlled", traits: "A rolling settlement with a route history. A designated refuge gives 2d6 opposition. Every regulated checkpoint records it." },
  // ---- Machine mounts ----
  { id: "utility-walker", name: "Utility Walker", kind: "machineMount", speed: 6, handling: "+0", hull: 8, armor: 1, range: 6, seats: "2", cargo: "2", hardpoints: "None", modules: "0", price: "1,200 SU", avail: "Controlled", traits: "De-networked four-legged Maintained chassis. Ignores ordinary rubble and slope; no occupant cover; reads as infrastructure on formal scans." },
  { id: "pack-walker", name: "Pack Walker", kind: "machineMount", speed: 5, handling: "-1d6", hull: 10, armor: 1, range: 8, seats: "1", cargo: "4", hardpoints: "1 Light", modules: "1", price: "1,600 SU", avail: "Controlled", traits: "Low cargo frame that follows a handler. Ignores ordinary difficult terrain; cannot Sprint carrying more than 2 Cargo Loads." },
  // ---- Living mounts ----
  { id: "kilnback", name: "Kilnback", kind: "livingMount", speed: 4, handling: "+0", grit: 10, wounds: 1, range: 6, carry: "2 cargo or 2 riders", endurance: "6 legs", price: "250 SU", avail: "Common", traits: "Shell-ridged six-limbed pack beast. Forages on scrub and brine, ignores ordinary long-travel fatigue, refuses open flame, will not abandon a dead handler. Removed at 1 Wound." },
  { id: "dry-courser", name: "Dry Courser", kind: "livingMount", speed: 8, handling: "+1d6", grit: 8, wounds: 2, range: 4, carry: "1 rider + Ready kit", endurance: "4 legs", price: "400 SU", avail: "Scarce", traits: "Sure-footed riding stock; nervous around heavy machinery. Handling bonus applies in open terrain and ordinary pursuit only. Removed at 2 Wounds." },
  { id: "trained-war-courser", name: "Trained War Courser", kind: "livingMount", speed: 8, handling: "+1d6", grit: 10, wounds: 3, range: 4, carry: "1 rider + Ready kit", endurance: "4 legs", price: "1,200 SU", avail: "Controlled", traits: "Conditioned for gunfire and close violence. Ignores the first panic trigger each scene; a directed Major Action makes a 3d6 natural attack. Full three-Wound structure." },
];

export const VEHICLE_BY_ID: Record<string, VehicleProfile> = Object.fromEntries(VEHICLE_PROFILES.map((v) => [v.id, v]));
