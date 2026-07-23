import { z } from "zod";
import { locationSchema, regionSchema, type Location, type LocationType } from "../schema/world";

/**
 * The Dry, region map data, derived from the authoritative survey poster
 * (uploads/the-dry-world-map.svg). That SVG draws the disc centered at
 * (385.78, 396) with r=360 in its native 1008x792 space; we map those native
 * coords into our clean 1000x1000 viewBox disc (center 500,500 r460) with
 * toXY(), so the disc keeps its desert palette while location placement and
 * region separations come straight from the source art. SVG_TO_VB applies the
 * same transform to raw SVG path/shape geometry rendered as a <g>.
 */
const SRC = { cx: 385.78, cy: 396, r: 360 };
const VB = { cx: 500, cy: 500, r: 460 };
export function toXY(px: number, py: number): { x: number; y: number } {
  return {
    x: VB.cx + ((px - SRC.cx) / SRC.r) * VB.r,
    y: VB.cy + ((py - SRC.cy) / SRC.r) * VB.r,
  };
}
/** Group transform mapping native SVG geometry into the 1000x1000 viewBox. */
export const SVG_SCALE = VB.r / SRC.r;
export const SVG_TO_VB = `translate(${VB.cx - SRC.cx * SVG_SCALE} ${VB.cy - SRC.cy * SVG_SCALE}) scale(${SVG_SCALE})`;

/** Region-band outlines copied verbatim from the source SVG, recolored to the
 * desert palette. Rendered (in native coords) inside the SVG_TO_VB group to
 * draw the separations between regions. Top → bottom. */
export interface RegionShape { id: string; d: string; tint: string }
export const REGION_SHAPES: RegionShape[] = [
  { id: "nhd", tint: "#cdb079", d: "M52.79,258.95c33.95-81.15,99.03-139.99,109.12-146.21,131.2,49.38,352.88,43.11,455.95,8.05,72.54,60.93,100.11,135.45,103.78,145.37s-579.43-43.98-668.86-7.2Z" },
  { id: "cif", tint: "#c4a06a", d: "M142.89,429.4s-.55,6.7.33,8.5c17.5-2.85,30.73-2.23,294.2-10.06,128.84.74,204.3-4.32,304.51,1.15,7.96,1.25,3.85-45.02.62-45.02-210.82,7.77-287.66-21.87-319.37-24.49-27.36-2.26-58.56-1.91-91.37,3.88-95.93,16.91-188.92,66.05-188.92,66.05Z" },
  { id: "cab", tint: "#b89a72", d: "M142.83,438.95c-2.46,6.39,2.88,13.35-.6,17.51s391.46,8.04,593.17,25.71c5.45-18.75,5.1-40.59,9-54.62-67.84-2.8-564.35,2.06-601.57,11.41Z" },
  { id: "ndd", tint: "#c9ab78", d: "M123.67,569.73s24.78-73.5,18.56-113.27c16.32-2,513.27,18.75,593.17,25.71-9.66,48.66-41.85,100.68-41.85,100.68l-569.89-13.12Z" },
  { id: "sdd", tint: "#ad8f60", d: "M123.67,569.73s-16.91,34.49-24.82,43.71c33.38,45.31,131.16,142.33,281.64,142.56,123.52-.68,242.63-57.8,313.07-173.15l-569.89-13.12Z" },
  // Northern Terraform Margin: a cap in the top-right corner, bounded by the
  // disc rim on the north/east and a hand-traced curve on the south-west.
  // Built from the disc geometry (center 385.78,396 r360).
  { id: "ntm", tint: "#c2a878", d: "M515,60 L540,105 L565,140 L605,160 L645,168 L660,170 L639,140 L604,110 L567,85 L527,65 Z" },
  // The Western Escarpments: a thin sliver down the far-west rim, from the west
  // edge of the Central Interior Flats to the Southern Deep Desert corner. The
  // inner (east) edge follows a hand-traced curve; the outer edge is the rim.
  { id: "wes", tint: "#9aa37c", d: "M128,280 L94,351 L94,420 L109,513 L121,566 L105,605 L92.7,608 L55.9,540 L33.5,470 L26.6,420 L25.78,396 L28.6,351 L38.9,300 L45,280 Z" },
];

/** Region name labels, positioned in native SVG coords. */
export interface RegionLabel { text: string; line2?: string; x: number; y: number }
export const REGION_LABELS: RegionLabel[] = [
  { text: "NORTHERN HIGH DESERT", x: 168, y: 150 },
  { text: "NORTHERN TERRAFORM", line2: "MARGIN", x: 470, y: 150 },
  { text: "CENTRAL INTERIOR FLATS", x: 86.69, y: 226.68 },
  { text: "WESTERN RIFT", line2: "ESCARPMENT", x: 33.21, y: 379.69 },
  { text: "CENTRAL AEOLIAN", line2: "BELT", x: 598, y: 352 },
  { text: "SOUTHERN AEOLIAN", line2: "BELT", x: 520, y: 402 },
  { text: "EASTERN", line2: "BADLANDS", x: 640, y: 446 },
  { text: "NORTHERN DEEP", line2: "DESERT", x: 562.97, y: 528.06 },
  { text: "SOUTHERN", line2: "DEEP DESERT", x: 457.44, y: 659.16 },
  { text: "SOUTHERN VOLCANIC", line2: "DRIFT", x: 476, y: 596 },
];

export type NodeShape = "dot" | "ring" | "diamond";
export interface LocationTypeMeta { label: string; color: string; shape: NodeShape }

export const LOCATION_TYPES: Record<LocationType, LocationTypeMeta> = {
  oasis: { label: "Oasis", color: "#6f8a4e", shape: "dot" },
  settlement: { label: "Settlement / Stronghold", color: "#b5471f", shape: "dot" },
  dead: { label: "Dead Oasis", color: "#837868", shape: "ring" },
  technological: { label: "Technological Locale", color: "#8a5aa0", shape: "dot" },
  anomalous: { label: "Alien / Anomalous", color: "#14110e", shape: "dot" },
  disputed: { label: "Hidden / Moving / Disputed", color: "#d8a23e", shape: "diamond" },
};

export interface RegionBandDef { id: string; name: string; band: [number, number] | null; wedge?: boolean; tint: string }
export const REGION_BANDS: RegionBandDef[] = [
  { id: "nhd", name: "Northern High Desert", band: [0, 0.235], tint: "#cdb079" },
  { id: "ntm", name: "Northern Terraform Margin", band: null, tint: "#c8b58a" },
  { id: "cif", name: "Central Interior Flats", band: [0.235, 0.41], tint: "#8fa59c" },
  { id: "cab", name: "Central Aeolian Belt", band: [0.41, 0.565], tint: "#c49682" },
  { id: "sab", name: "Southern Aeolian Belt", band: [0.565, 0.655], tint: "#a394a1" },
  { id: "ebd", name: "Eastern Badlands", band: null, tint: "#b59a86" },
  { id: "ndd", name: "Northern Deep Desert", band: [0.655, 0.8], tint: "#c4a675" },
  { id: "sdd", name: "Southern Deep Desert", band: [0.8, 1.0], tint: "#94a3ad" },
  { id: "svd", name: "Southern Volcanic Drift", band: null, tint: "#b06a4a" },
  { id: "wes", name: "Western Rift Escarpment", band: null, wedge: true, tint: "#9aa37c" },
];

/** Terrain features copied verbatim (native SVG coords) from the source poster,
 * rendered inside the SVG_TO_VB group with desert fills + italic labels. */
export type TerrainShape =
  | { kind: "path"; d: string }
  | { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number }
  | { kind: "circle"; cx: number; cy: number; r: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number; transform: string };
export interface TerrainDef { id: string; name: string; info: string; shape: TerrainShape; label: { x: number; y: number; rot?: number } }
/** Large "areas of intrigue", selectable like locations, but information-only
 * (no Heat or Pressure). Descriptions distilled from the Codex world entries. */
export const TERRAIN: TerrainDef[] = [
  { id: "watching-plain", name: "The Watching Plain", info: "Empty terrain where travelers feel watched from all sides and Heat never rises. Even witnessed violence triggers no response. Used to move things through unlogged ground, for a price.", shape: { kind: "rect", x: 532.8, y: 186.31, w: 54.66, h: 29.53, transform: "translate(18.75 -46.09) rotate(4.79)" }, label: { x: 552.58, y: 191.76, rot: 4.83 } },
  { id: "whisper-dunes", name: "The Whisper Dunes", info: "Sand formations that emit low-frequency vibration and, over days, produce shared dreams with consistent elements. Tracked by an academic network that never meets in person.", shape: { kind: "path", d: "M436.66,330.22c-2.57-1.17-5.21-2.4-7.1-4.5s-2.84-5.31-1.5-7.8c8.44.29,16.96-1.81,24.3-6,1.64-.94,3.25-1.99,5.07-2.51,1.98-.57,4.09-.48,6.13-.22,9.41,1.19,18.32,5.99,24.49,13.2,1.66,1.94,3.19,4.21,3.27,6.77s-1.83,5.31-4.38,5.26c7.35.22,14.71.43,22.06.65,3.08.09,6.2.19,9.14,1.09,3.42,1.05,6.45,3.13,9.88,4.18,5.29,1.62,11,.61,16.5,1.2,6.41.68,12.37,3.5,18.18,6.28,5.13,2.45,10.89,5.69,11.88,11.29.86,4.89-2.61,9.76-7.08,11.91s-9.68,2.1-14.6,1.48c-16.79-2.11-33.14-10.24-49.88-7.75-4.08.61-8.08,1.84-12.2,2.08s-8.59-.69-11.39-3.72c-2.65-2.86-3.78-7.46-7.47-8.73-5.52-1.91-10.37,5.5-16.2,5.24-.85-5.73-.31-16.63-3.61-21.43-2.84-4.14-11.14-5.78-15.48-7.95Z" }, label: { x: 459.27, y: 345.71, rot: -0.06 } },
  { id: "the-breather", name: "The Breather", info: "Wind stops for hours or days, then returns harder, on no predictable schedule. Locals sell crossing-timing estimates and accept no responsibility for bad ones.", shape: { kind: "rect", x: 173.45, y: 308.76, w: 112.04, h: 54.74, transform: "translate(-138.69 162.64) rotate(-30.45)" }, label: { x: 202.11, y: 359.56, rot: -38.7 } },
  { id: "mirror-flats", name: "The Mirror Flats", info: "A salt desert that breaks compasses and depth perception past about thirty meters. Guides keep separate routes as advantage; one has been removing competitors' markers for years.", shape: { kind: "ellipse", cx: 438.74, cy: 513.92, rx: 132.55, ry: 46.23 }, label: { x: 402.41, y: 519.58 } },
  { id: "ash-spiral", name: "Ash Spiral", info: "A slow-rotating column of fine ash roughly four kilometers across, spun by no measurable cause. Scavengers work the ash field around it for material deposited from elsewhere, enduring reduced visibility and a low hum that disorients with prolonged exposure.", shape: { kind: "circle", cx: 359.7, cy: 623.14, r: 27.89 }, label: { x: 336.57, y: 625.66 } },
];

export interface RouteDef { id: string; label: string; kind: "solid" | "dashed"; color: string; via: string[] }
export const ROUTES: RouteDef[] = [
  // The two principal corridors.
  { id: "spine", label: "Central Spine Run", kind: "solid", color: "#b5471f", via: ["nine-palms", "harrows-well", "stone-cross", "tithe", "kestrel", "redwater-reach", "low-sun"] },
  { id: "deadline", label: "Western Dead-Line", kind: "dashed", color: "#9c7530", via: ["glasswake", "amberline", "old-kestrel", "last-mile"] },
  // Caravan branches (solid) and Open Wilds / Abandoned lines (dashed) drawn from
  // the Atlas 'Travel Between Places' notes for each region.
  { id: "north-descent", label: "Northern Descent", kind: "solid", color: "#bd8a44", via: ["stone-cross", "spinewatch"] },
  { id: "margin", label: "Terraform Margin Line", kind: "solid", color: "#bd8a44", via: ["stone-cross", "rimehold", "cold-scar"] },
  { id: "margin-spur", label: "Green Knife Spur", kind: "dashed", color: "#93805a", via: ["rimehold", "green-knife"] },
  { id: "interval-spur", label: "Interval Six Line", kind: "dashed", color: "#93805a", via: ["cold-scar", "interval-six"] },
  { id: "canyon", label: "Eastern Canyon Line", kind: "dashed", color: "#93805a", via: ["harrows-well", "relay-7k", "spinefall"] },
  { id: "salt", label: "Deep Salt Line", kind: "dashed", color: "#93805a", via: ["redwater-reach", "black-tin", "salt-yards"] },
  { id: "volcanic", label: "Volcanic Descent", kind: "solid", color: "#bd8a44", via: ["iron-mesa", "cinderhouse", "furnace-mile"] },
  { id: "escarpment", label: "Escarpment Line", kind: "solid", color: "#bd8a44", via: ["glasswake", "bridgewake", "downline"] },
  { id: "deep-approach", label: "Deep Desert Approach", kind: "dashed", color: "#93805a", via: ["iron-mesa", "hard-stop"] },
];

type Raw = [id: string, name: string, type: LocationType, region: string, px: number, py: number, heat: number, blurb: string, tracks?: Location["tracks"]];
// px,py are native coordinates read directly off the source survey SVG.
const RAW: Raw[] = [
  ["black-step", "The Black Step", "anomalous", "nhd", 385.92, 74.56, 2, "A seamless slab of dark stone that swallows light and signal. Carvings surface during stellar alignments and fade before anyone can document them."],
  ["white-echo", "White Echo", "settlement", "nhd", 310.6, 110.83, 5, "The Dry's first arcology, still powered and self-maintaining. Its population is simply gone, no bodies, no signals, and sound carries impossibly far."],
  ["spinewatch", "Spinewatch", "settlement", "nhd", 392.02, 143.59, 4, "An unofficial caravan watchtower over a critical northern route. Never empty, never in charge of itself; its crew trades what it sees."],
  ["gunmetal-row", "Gunmetal Row", "disputed", "nhd", 482.54, 95.65, 8, "A black-market caravan city that assembles for trade windows and disperses before it can be mapped. Two decades real, with no stable telemetry signature.", [{ id: "gr-raid", name: "Inspection Sweep", total: 4, filled: 1, caption: "Track fills → Compact seizes the cache; +3 Heat and a severed northern supplier." }]],
  ["cold-scar", "Cold Scar", "settlement", "ntm", 580, 124, 3, "A twelve-kilometer strip that stays permanently, inexplicably cold. Crops fail far more often, and two edge settlements share a water truce that holds only while neither tests it.", [{ id: "cs-truce", name: "Water Agreement Breakdown", total: 4, filled: 0, caption: "Track fills → the unenforceable water truce collapses; both edge settlements move on the same table at once." }]],
  ["nine-palms", "Nine Palms", "oasis", "cif", 200.96, 186.34, 3, "Agricultural outpost around nine engineered palms long past their lifespan that keep producing. No one knows who maintains them, and they never fail while the Palm Watch is watching."],
  ["harrows-well", "Harrow's Well", "oasis", "cif", 270.1, 177.8, 4, "A vertical oasis built around a deep borehole. Homes cling to the walls. Falling is the leading cause of death. The water is clean. The rent is not.", [{ id: "hw-bore", name: "Borehole Subsidence", total: 6, filled: 2, caption: "Track fills → the lower tiers flood-collapse; water turns brackish, and 600 residents are displaced upward." }]],
  ["stone-cross", "Stone Cross", "oasis", "cif", 329.98, 172.07, 6, "A former religious settlement turned neutral ground for negotiations. Violence here spikes Heat catastrophically. Everyone knows it. That is why it works.", [{ id: "sc-truce", name: "Neutral Ground Breakdown", total: 4, filled: 1, caption: "Track fills → the truce voids; every faction present settles old debts at once. Regional Heat +4." }]],
  ["tithe", "Tithe", "oasis", "cif", 390.98, 179.07, 5, "An oasis that taxes caravans brutally but fairly. Refusal means exile into the wastes. The math is simple enough that most pay.", [{ id: "tithe-toll", name: "Toll War", total: 4, filled: 0, caption: "Track fills → two caravan blocs stop paying and start shooting; the Spine clots for a season." }]],
  ["kestrel", "Kestrel", "oasis", "cif", 451.98, 182.07, 11, "The city that holds. Built inward rather than outward, Kestrel survives by refusing to grow. Its terraform core keeps forty thousand alive. Three powers share an uneasy authority: the Maintenance Conclave, the Caravan Compact, and the Sheriff.", [{ id: "kestrel-water", name: "Water Stability Collapse", total: 8, filled: 5, caption: "Track fills → rationing at 60% reduction, the Compact suspends all outbound routes, the Conclave enforces martial access. Heat +4 immediately." }, { id: "kestrel-power", name: "Conclave / Compact Standoff", total: 6, filled: 2, caption: "Track fills → the two powers stop cooperating; the Sheriff's mandate collapses and Kestrel runs on force." }]],
  ["redwater-reach", "Redwater Reach", "oasis", "cif", 526.98, 195.07, 7, "An oasis built around a failing desalination tower. Water is rationed by hour, not by person. The tower sometimes runs better after executions. No one has proven a connection.", [{ id: "rr-tower", name: "Desalination Tower Failure", total: 6, filled: 3, caption: "Track fills → the tower goes cold; the Reach has nine days of stored water and no ninth-day plan." }]],
  ["low-sun", "Low Sun", "oasis", "cif", 593.98, 202.07, 3, "A sunken city built into a shallow crater to escape windstorms. Permanent twilight. Known for mediators, not lawmen. Disputes resolved here tend to stay resolved."],
  ["dusthook", "Dusthook", "disputed", "cif", 375.65, 237.83, 6, "A refueling outpost that relocates every few years, before it becomes indispensable enough to be targeted. Its current location is known only to regular users."],
  ["sunken-array", "The Sunken Array", "technological", "cab", 469.82, 259.55, 7, "A buried sensor field on reserve power, older than any institution that could have built it, still detecting something below the crust. One person can read it, and will not."],
  ["amberline", "Amberline", "dead", "cab", 301.91, 291.61, 2, "An oasis on the old spine between Old Kestrel and Glasswake, powered by a buried grid of scavenged capacitors no one fully understands. When a sector fails, that part of town goes dark until the fault is found by hand. A waypoint for traffic bypassing the New Spine."],
  ["old-kestrel", "Old Kestrel", "dead", "cab", 396.26, 293.48, 5, "The original Kestrel site, half-buried and officially non-viable. It still emits faint system pings. No one goes to find out why."],
  ["last-mile", "Last Mile", "dead", "cab", 572.58, 316.14, 3, "A settlement at the dead end of a transit corridor that has not carried traffic in years. It functions, but everyone here is waiting, and not for the same thing."],
  ["the-ledger", "The Ledger", "disputed", "cab", 328.48, 327.27, 6, "A hidden settlement that survives on falsified maintenance data tuned to pass Engine checks without drawing support or scrutiny. The CIA suspects it exists but cannot find it."],
  ["iron-mesa", "Iron Mesa", "settlement", "sab", 387.72, 379.69, 9, "A fortified mining outpost. Officially neutral. Unofficially armed to the teeth. One of the few places Verdant World ships still land.", [{ id: "im-arms", name: "Arms Escalation", total: 8, filled: 4, caption: "Track fills → the Mesa's neutrality ends; it picks a buyer and the Belt arms around it." }]],
  ["horizon-lock", "Horizon Lock", "technological", "cab", 176.42, 282.83, 4, "A sealed terraforming hub, its doors fused shut and its systems still running. No one agrees whether opening it would stabilize the region or doom it, which has blocked every attempt."],
  ["glasswake", "Glasswake", "dead", "cab", 176.42, 396, 3, "A vitrified dead oasis, the sand fused to glass by something nobody recorded. Start of the western dead-line."],
  ["long-shade", "The Long Shade", "anomalous", "wes", 66.78, 427.83, 1, "A formation casting a shadow longer and colder than any sun angle allows. Equipment ages faster inside it, yet people shelter there anyway, the cold beats the wind."],
  ["pale-loom", "The Pale Loom", "anomalous", "sab", 154.28, 433.32, 2, "A subterranean growth of bone-white fiber that extends and retracts on no observable cycle. Samples decay within hours of extraction, and it offers nothing retrievable."],
  ["black-tin", "Black Tin", "settlement", "sab", 282.28, 425.27, 5, "A scrap-built outpost around an intact, sealed orbital cargo pod that simply came down. The speculation about what's inside is the economy, and the Sealed Interest works to keep it shut."],
  ["deep-choir", "The Deep Choir", "anomalous", "ebd", 463.55, 438.3, 2, "A canyon of harmonic vibration resembling layered voices that, over days, synchronizes group heart rates. Its high-variance telemetry gives a local noise immunity like the Watching Plain."],
  ["spinefall", "Spinefall", "technological", "ebd", 548.3, 436.37, 6, "Collapsed Spine pylons fallen across a canyon, where gravity behaves slightly wrong near the wreckage. Used by traffic that prefers not to be tracked."],
  ["salt-yards", "The Salt Yards", "settlement", "ndd", 328.82, 481.4, 5, "Miles of evaporated basins and rusting machinery from a failed extraction project where whole crews once vanished. Now off-the-books storage for groups who need things to stay not-found."],
  ["relay-7k", "Relay 7-K", "settlement", "ebd", 473.09, 463.42, 8, "A communications relay in the eastern badlands. CIA advisories arrive here first. Sometimes altered.", [{ id: "r7k-tamper", name: "Signal Tampering", total: 6, filled: 2, caption: "Track fills → the relay starts editing advisories at scale; the whole badlands acts on lies." }]],
  ["null-point", "Null Point", "disputed", "ndd", 213.94, 538.71, 0, "A location where Heat never rises. Either nothing happens here, or nothing is recorded. Its position is never the same when people describe it."],
  ["quiet-vault", "The Quiet Vault", "disputed", "sdd", 214.03, 629.99, 4, "An underground facility rumored to store unfiltered Consensus Engine telemetry. Entry is described as a death sentence. Or worse.", [{ id: "qv-breach", name: "Containment Breach", total: 10, filled: 1, caption: "Track fills → raw telemetry leaks to the surface; the Engine reclassifies the whole Deep Desert as a correction zone." }]],
  ["silent-geometry", "The Silent Geometry", "anomalous", "sdd", 385.92, 690.39, 1, "A field of impossibly angled stone shapes that no two observers map alike. The Engine flags it non-convergent and declines to model it, an environment to navigate, not a puzzle to solve."],
  // Region 08 Southern Deep Desert, new Atlas settlements.
  ["hard-stop", "Hard Stop", "settlement", "sdd", 300, 662, 3, "The last outpost before the deep desert stops promising a return. About 640 people, a fuel cache, and one hard rule: log your route out, or no one comes looking.", [{ id: "hs-fuel", name: "Fuel Cache Runs Dry", total: 4, filled: 1, caption: "Track fills → the last resupply before the deep desert closes; anyone already out there is on their own reserves." }]],
  ["driftgrave", "Driftgrave", "anomalous", "sdd", 250, 700, 1, "A slow-moving field of caravan hulls, survey frames, and collapsed shelters that the sand keeps re-burying and re-exposing. What it surrenders one season, it takes back the next."],
  // Region 09 Southern Volcanic Drift, entirely new to the map.
  ["cinderhouse", "Cinderhouse", "settlement", "svd", 470, 610, 5, "A sealed geothermal settlement of roughly 4,100 that runs on the heat it sits over. One superintendent holds authority no charter defines, because a single open door can vent an entire gallery.", [{ id: "ch-seal", name: "Gallery Seal Failure", total: 6, filled: 2, caption: "Track fills → a seal gives; a gallery vents and the superintendent's emergency powers become permanent, or the settlement burns proving they should not be." }]],
  ["furnace-mile", "Furnace Mile", "settlement", "svd", 525, 645, 6, "A line of thermal exchangers, vent caps, and temporary housing strung across an active heat field. Crews move constantly as one section turns unsafe and another cools back into tolerance.", [{ id: "fm-field", name: "Heat Field Shift", total: 6, filled: 3, caption: "Track fills → the tolerable corridor moves faster than the crews can; a work camp is stranded on ground that is no longer safe." }]],
  ["red-aperture", "Red Aperture", "disputed", "svd", 445, 662, 4, "A line of superheated vents whose glow carries through ash for kilometers. Officially a denied worksite. Unofficially worked anyway, by crews who never file what they pull out of it."],
  // Region 02 Northern Terraform Margin, new Atlas settlements.
  ["rimehold", "Rimehold", "settlement", "ntm", 617, 152, 4, "A terraform hamlet of ~3,600 built in the lee of an atmospheric-processor bank that is its entire climate. The maintenance council refuses Authority upgrades, but the oldest control assemblies can no longer be reproduced.", [{ id: "rh-bank", name: "Atmospheric Bank Imbalance", total: 4, filled: 1, caption: "Track fills → the processors tip fully to condensation and the breathable-air margin collapses; Rimehold begins rationing air." }]],
  ["green-knife", "Green Knife", "oasis", "ntm", 646, 174, 3, "An agricultural ravine where engineered moss, root mats, and low trees form the densest uncontrolled growth in the north. Cutting it without permission is treated as violence, and lately it has begun spreading past the monitored ground.", [{ id: "gk-spread", name: "The Green Escapes", total: 4, filled: 1, caption: "Track fills → the growth breaches the ravine and reaches a buried terraforming conduit, drawing power no one authorized." }]],
  ["interval-six", "Interval Six", "technological", "ntm", 544, 116, 1, "An abandoned environmental outpost whose doors still open to valid credentials and whose equipment looks freshly serviced, though no crew is assigned. Its logs end several cycles before any visitor arrives, whatever the date."],
  // Region 10 Western Rift Escarpment, new Atlas settlements.
  ["bridgewake", "Bridgewake", "settlement", "wes", 74, 470, 4, "A vertical town clinging to both walls of a narrow rift, crossed by powered cables and one reinforced bridge. The Rope Council takes parts and labor only on terms that expire before any patron can own the crossing.", [{ id: "bw-cross", name: "The Last Crossing Fails", total: 6, filled: 2, caption: "Track fills → both major crossings fail or are sabotaged; the region splits into isolated sides and every rescue becomes a claim on who owns reconnection." }]],
  ["downline", "Downline", "settlement", "wes", 90, 502, 3, "A freight-lift settlement around an industrial hoist into a wind-sheltered cleft. When the lift fails the detour adds legs no heavy vehicle can manage, so the Lift Crew's priority rules are absolute and every exception is recorded."],
  ["hollow-mercy", "Hollow Mercy", "settlement", "wes", 56, 396, 2, "A tunnel refuge widened from an old service bore, stable enough on air that it became a community. It takes displaced families for one cycle without question; staying longer takes work, sponsorship, or a plan to leave."],
];

/** Condensed dossier detail per location, distilled from the location reference.
 * Surfaced on the world map's Location File panel. Fields are optional. */
interface DossierEntry { generates?: string; faction?: string; gm?: string }
const DOSSIER: Record<string, DossierEntry> = {
  "black-step": {
    generates: "Recurring small pilgrimages. People come to look, not to worship, and the looking draws attention once someone talks about it publicly.",
    faction: "A loose, unmeeting network of observers (cartographers, scavengers, one former CIA analyst) passes notes about the Step with no stated purpose. The Engine has not flagged them. Yet.",
    gm: "A place where things are noticed without being understood. Useful for introducing information the players cannot immediately act on.",
  },
  "white-echo": {
    generates: "Salvage attempts, transient habitation, and CIA documentation requests that never produce a follow-up report.",
    faction: "Scavengers called the Residency use the arcology as shelter under an unspoken rule: do not strip critical systems. A working arcology is worth more than its parts, and the understanding has held about six years.",
    gm: "Operational infrastructure with no legitimate claim on it. Contested without being formally disputed, and strange in ways that reward patient investigation.",
  },
  "spinewatch": {
    generates: "Route intelligence. The watch knows which caravans passed, when, how armed, and whether they reached the next waypoint. Traded, not sold.",
    faction: "The rotating crew has no name, structure, or leader, only a shared practice: if you work the watch, you share what you see. They have repeatedly declined to be controlled.",
    gm: "Where players learn things they were not supposed to know yet, and where someone may want to stop that.",
  },
  "gunmetal-row": {
    generates: "Access to goods and services not available through logged channels, priced for the infrastructure that keeps that access hidden.",
    faction: "Coordinated by a few individuals who set the schedule and location windows. They are not publicly known. Finding them requires being known to them first.",
    gm: "A black-market caravan city that assembles for trade windows and disperses before it can be mapped. The Engine has no stable telemetry for it.",
  },
  "cold-scar": {
    generates: "Resource tension. The water is real and the cold is real, and both draw people who make different calculations about whether the trade is acceptable.",
    faction: "Two small permanent settlements on the Scar's eastern edge share a water-management agreement brokered about three years ago by a mediator who passed through and never returned. It functions, but neither settlement can enforce it alone, so it holds only as long as neither side tests it.",
    gm: "A functional compromise one bad season from collapse. Players who arrive during a stable period may not recognize the tension until they cause it.",
  },
  "nine-palms": {
    generates: "Food production and low-level agricultural trade, plus persistent unease among residents who think about the palms too long.",
    faction: "The Palm Watch keeps a voluntary observation schedule around the trees, believing attention is what the palms require. The palms have never failed while someone was watching.",
    gm: "Rewards investigation, punishes direct interference. The answer to what is happening here exists, but will not be found quickly.",
  },
  "harrows-well": {
    generates: "Water access and a defensible isolation, plus a population that is extremely calm about vertical risk.",
    faction: "The Well Stewards maintain the borehole pumps and the rope-and-ladder infrastructure. Their authority is limited to the infrastructure, and they exercise it without commentary.",
    gm: "Water-secure and hard to enter or leave quickly. Good for things that need hiding, bad for things that need to move fast.",
  },
  "stone-cross": {
    generates: "Mediation requests, neutral meetings, and the occasional transfer of something too sensitive for logged waypoints.",
    faction: "Three resident families provide food, shelter, and discretion to negotiating parties, and charge for all three. They take no sides. Outsiders call them the Crosskeepers, which they find embarrassing.",
    gm: "Where deals get made, and where the deals players made elsewhere come looking for them.",
  },
  "tithe": {
    generates: "Transit revenue, resentment, and a stretch of Spine Run maintained better than anything nearby.",
    faction: "The Route Accounting Body, five residents drawn by lot, sets rates and authorizes exile by majority vote. There is no appeal. Membership is a burden, not an honor.",
    gm: "Rules that work, enforced without sentiment. Test them and the RAB is serious; work within them and it is surprisingly useful.",
  },
  "redwater-reach": {
    generates: "Water-scarcity politics and a population accustomed to structured deprivation, where governance carries visible weight.",
    faction: "The five-member Water Council controls the rationing schedule, appointed by consensus and very hard to remove. Not organized corruption, but individual accommodations.",
    gm: "Resources are real and limited. The execution-and-tower correlation is a tone tool: use it carefully and do not explain it.",
  },
  "low-sun": {
    generates: "Negotiation traffic, a reputation that draws outside problems, and a population skilled at de-escalation.",
    faction: "The Mediation House is a single building run by residents with aptitude for the work. It charges nothing, accepts contributions, and has no leadership. Whoever is present decides which cases to take.",
    gm: "Where players go to settle a dispute without violence. The House will help, but it will not take sides, enforce outcomes, or shield players from the agreements they reach.",
  },
  "dusthook": {
    faction: "Operated by a quiet third-generation family with no interest in scale or visibility, and considerable interest in continued operation. They relocate every few years before becoming indispensable enough to be targeted.",
    gm: "A refueling outpost whose current location is known only to regular users. It will not be the current location indefinitely.",
  },
  "sunken-array": {
    faction: "A few technical specialists know the Array exists. Fewer know where it is. One knows how to read its output. That person is not sharing.",
    gm: "A buried sensor field on reserve power, older than the records of any institution that could have built it, still detecting something below the crust.",
  },
  "amberline": {
    generates: "Off-log transit commerce, short-term lodging, and a repair economy built on the capacitor grid's chronic minor failures.",
    faction: "The Amberline Grid Crew (four to eight engineers and apprentices) maintains the capacitor system, paid through an informal tax on power use. They hold more real authority than anyone with a title, because they can turn the lights off. They have not.",
    gm: "Infrastructure knowledge is power here, and its holders are not interested in politics. Until someone makes them interested.",
  },
  "old-kestrel": {
    faction: "Current residents are not a faction, only individuals and small groups who share a location and a preference for not being found. They cooperate on survival and nothing else. The pings are not from the original Kestrel systems.",
    gm: "Where things go that the current Kestrel will not acknowledge: records, people, equipment. Accessible if players know where to look and do not announce themselves.",
  },
  "last-mile": {
    faction: "None. Last Mile has no structure beyond the informal agreements that keep infrastructure running. Attempts to organize have failed through collective disinterest, not conflict.",
    gm: "Everyone here is waiting, though not for the same thing. The waiting is psychological, not operational, but it shapes every decision.",
  },
  "the-ledger": {
    faction: "A small technical group maintains falsified maintenance data tuned to pass Engine checks without drawing support or scrutiny. New residents are integrated carefully; some are never told. The CIA suspects it exists but has not found it.",
    gm: "A hidden settlement that survives on convincing lies to the Engine. Discovery ends it.",
  },
  "iron-mesa": {
    generates: "Raw materials, transit priority from Verdant World shipping, and security maintained far above its official non-aligned status.",
    faction: "The Mesa Extraction Authority, a corporate structure now quasi-independent, employs only who it needs and asks nothing about where workers came from. The Engine does not want the Mesa disrupted, and everyone knows it.",
    gm: "Leverage depends entirely on whether you help or threaten output. The MEA is operational, not ideological, and will accommodate almost anything that does not interrupt extraction.",
  },
  "horizon-lock": {
    faction: "Two groups have separately tried to open the Lock in the past decade. Neither succeeded, neither reported to the other, and both know the other tried.",
    gm: "A sealed terraforming hub, doors fused, systems still drawing power. No one agrees whether opening it would save the region's atmosphere or destroy it, which has stopped every attempt.",
  },
  "glasswake": {
    faction: "Residents skew toward people with reasons not to be found. Not a conspiracy, but selection pressure: the oasis is hard to approach unseen and easy to misread on sensors.",
    gm: "Sand fused to black glass scatters light and holds false heat signatures. Learning to read the distortion takes about two weeks.",
  },
  "long-shade": {
    gm: "A formation whose shadow runs longer and colder than any sun angle allows, aging equipment left in it. People shelter there anyway; the cold beats the wind. Develop it toward something larger, or leave it as atmosphere where physics is slightly wrong.",
  },
  "pale-loom": {
    faction: "None. The Loom draws individual accounts, not organized interest, because the accounts are hard to verify and it offers nothing retrievable. Samples decay within hours.",
    gm: "Not a one-session mystery. It grows more specific the more players investigate, and the specificity should be unsettling rather than reassuring.",
  },
  "black-tin": {
    generates: "Transit traffic, a salvage economy, and low-level tension between residents who want to open the sealed pod and those who believe its sealed status is what keeps them relevant.",
    faction: "The Sealed Interest, an informal alignment opposing any opening, works through social pressure, information control, and reportedly direct interference with equipment. The name came from outside.",
    gm: "A scrap outpost around an intact, sealed orbital cargo pod that simply came down. The speculation is the economy.",
  },
  "deep-choir": {
    faction: "No permanent presence. Occasional visitors seek the synchronization effect for reasons they rarely share.",
    gm: "A canyon of harmonic vibration that syncs the heart rates of groups over days. Like the Watching Plain, its Engine telemetry runs high-variance, a form of local noise immunity.",
  },
  "spinefall": {
    faction: "Two route-operator groups use Spinefall waypoints and know it. Their arrangement not to interfere is about four years old and holds because neither has tested it directly.",
    gm: "Collapsed transit pylons where gravity behaves slightly wrong. Used by traffic that prefers not to be tracked, since the Engine's telemetry here is unreliable.",
  },
  "salt-yards": {
    faction: "Used for storage by parties who need things to stay not-found. The terrain defeats systematic search, and several groups store things here without knowing of each other.",
    gm: "Miles of evaporated basins and rusting machinery. During a strike decades ago, entire crews vanished with no explanation. Some machines still hold personal effects.",
  },
  "relay-7k": {
    generates: "CIA advisories for the southern badlands, routed first through here. Sometimes altered.",
    faction: "The crew is too small to factionalize. Some know what is happening to the transmissions; at least one knows exactly and has chosen not to stop it. The CIA monitors quietly without telling them.",
    gm: "Information that may be accurate, altered, or both in different portions. Players who find the alteration gain leverage, and should consider who they are using it against.",
  },
  "null-point": {
    gm: "A place where Heat never rises. Accounts put it in different regions, or describe it as moving. It may be many places, one place experienced differently, or a rumor with enough detail to function as a place. Never fully define it.",
  },
  "quiet-vault": {
    gm: "An underground facility scrubbed from all records, rumored to hold unfiltered Engine telemetry. Entry is called a death sentence, or worse. Make it a destination players move toward across a campaign; decide what the unfiltered truth looks like before they arrive.",
  },
  "silent-geometry": {
    gm: "Impossible stone angles that no two observers map the same way; the Engine flags the field non-convergent and declines to model it. Not resolvable by investigation. Treat it as an environment to navigate, not a puzzle to solve.",
  },
  "hard-stop": {
    generates: "Last-chance resupply, route logging, and the quiet economy of people betting on their own return.",
    faction: "No governing body, only a keeper of the fuel cache and the route log whose word is followed because everyone needs the next tank and the promise that someone will come looking.",
    gm: "The threshold to the deep desert. Use it to make the players commit: what they buy, log, and leave behind here is what they have when the map stops promising anything.",
  },
  "driftgrave": {
    faction: "None. Scavengers work it individually and warily; the field's slow movement means a claim marked one week is buried the next, and two crews rarely agree on where anything is.",
    gm: "A moving wreck-field that re-buries and re-exposes on no schedule. Good for a recovery under time pressure, or for surfacing something from an earlier session the players thought was gone.",
  },
  "cinderhouse": {
    generates: "Geothermal power, sealed shelter during ash events, and dependence on a maintenance authority that outgrew its charter.",
    faction: "The superintendent holds emergency sealing authority no charter fully defines. Workers accept strict procedure because one open door endangers a gallery, and resist every attempt to make that emergency power permanent ownership.",
    gm: "Dependence creates politics. The seals that keep everyone alive also give one office leverage no one voted for. Decide what the superintendent wants before the players arrive.",
  },
  "furnace-mile": {
    generates: "Industrial output, hazard pay, and constant relocation as the safe corridor drifts across the heat field.",
    faction: "Work crews organized around section bosses who read the heat field by instinct and reputation. No single authority; the corridor is governed by whoever last called a section right.",
    gm: "A settlement that never stops moving. Use the shifting heat field as a clock: the ground the players are standing on has a countdown they cannot see.",
  },
  "red-aperture": {
    faction: "Officially denied, so no one admits to working it. In practice several crews pull material from the vent margins and never file it, each pretending the others are not there.",
    gm: "A worksite that does not officially exist, which makes everything recovered from it deniable and everyone present a liability to everyone else. Denial is the leverage.",
  },
  "rimehold": {
    generates: "Filters, cold-grown fungi, preserved food, and environmental data no one on Aurea will admit is strategically important.",
    faction: "A maintenance council elected from registered work crews runs the processor bank and rejects any Authority retrofit that would centralize control. Their leverage is the only reliable condensation belt in the north; their weakness is a control assembly they can no longer reproduce.",
    gm: "A settlement whose entire climate is one aging machine. Every mission that touches the bank is life support, so the stakes are never abstract.",
  },
  "green-knife": {
    generates: "Food and low-level agricultural trade, plus the only dense green in the northern half of The Dry, visible for kilometers.",
    faction: "The ravine community treats every meter of growth as farm and life-support at once; cutting it without leave is answered as violence. The plants have begun spreading past the monitored ground, which is either successful adaptation or a system escaping its bounds.",
    gm: "Rewards restraint and punishes the obvious fix. Whether the spread is triumph or contagion is a decision the table gets to make.",
  },
  "interval-six": {
    generates: "Emergency shelter and a quiet custom of leaving something useful behind, kept by caravans who never planned to stay.",
    faction: "No crew is assigned and no supply record shows continued operation, yet the equipment stays serviced. People who spend more than one night report the station preparing for a shift change that never comes.",
    gm: "Working infrastructure that answers to no one and remembers a schedule no one keeps. Use it to unsettle, not to explain.",
  },
  "bridgewake": {
    generates: "Passage. The town profits from every crossing and fears becoming indispensable enough to be owned.",
    faction: "The Rope Council schedules loads, inspections, rescues, and closures without claiming authority beyond the crossing. It accepts parts and labor only through agreements that expire before one patron can become permanent.",
    gm: "A chokepoint whose politics are the price of the far side. Damage the cable and you redraw the region in an afternoon.",
  },
  "downline": {
    generates: "Sheltered transit for caravans bypassing surface wind, moved on the lift in scheduled loads.",
    faction: "The Lift Crew keeps strict priority rules, emergency over cargo, water over weapons, repair parts over almost everything, and records every exception because unrecorded mercy becomes a precedent someone will demand.",
    gm: "A settlement that runs on a single machine and a rulebook. The drama is who gets to break the order, and what it costs them later.",
  },
  "hollow-mercy": {
    generates: "Refuge. It takes displaced families for one cycle without question, so every failing settlement nearby sends people here.",
    faction: "The refuge began as an emergency shelter and became a community because the air held and the Authority never assigned an owner. Its one-cycle rule is harsh enough to prevent collapse and open enough to matter.",
    gm: "A pressure-relief valve for the whole escarpment. Threaten it and you threaten everyone's fallback at once.",
  },
};

export const LOCATIONS: Location[] = z.array(locationSchema).parse(
  RAW.map(([id, name, type, region, px, py, heat, blurb, tracks]) => ({
    id, name, type, region, ...toXY(px, py), heat, blurb, tracks: tracks ?? [], ...DOSSIER[id],
  })),
);

export const REGIONS = z.array(regionSchema).parse(
  REGION_BANDS.map((r) => ({ id: r.id, name: r.name })),
);

export const LOCATIONS_BY_ID: Record<string, Location> = Object.fromEntries(LOCATIONS.map((l) => [l.id, l]));
export const REGIONS_BY_ID: Record<string, { id: string; name: string }> = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
export const INTRIGUE_BY_ID: Record<string, TerrainDef> = Object.fromEntries(TERRAIN.map((t) => [t.id, t]));
