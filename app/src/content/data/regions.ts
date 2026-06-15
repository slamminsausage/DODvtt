import { z } from "zod";
import { locationSchema, regionSchema, type Location, type LocationType } from "../schema/world";

/**
 * The Dry — region map data, derived from the authoritative survey poster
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
  { id: "sdf", tint: "#c9ab78", d: "M123.67,569.73s24.78-73.5,18.56-113.27c16.32-2,513.27,18.75,593.17,25.71-9.66,48.66-41.85,100.68-41.85,100.68l-569.89-13.12Z" },
  { id: "sdd", tint: "#ad8f60", d: "M123.67,569.73s-16.91,34.49-24.82,43.71c33.38,45.31,131.16,142.33,281.64,142.56,123.52-.68,242.63-57.8,313.07-173.15l-569.89-13.12Z" },
];

/** Region name labels, positioned in native SVG coords. */
export interface RegionLabel { text: string; line2?: string; x: number; y: number }
export const REGION_LABELS: RegionLabel[] = [
  { text: "NORTHERN HIGH DESERT", x: 152, y: 62 },
  { text: "CENTRAL INTERIOR FLATS", x: 86.69, y: 226.68 },
  { text: "THE WESTERN", line2: "ESCARPMENTS", x: 33.21, y: 379.69 },
  { text: "CENTRAL AOLIAN", line2: "BELT", x: 591.25, y: 337.26 },
  { text: "SOUTHERN AOLIAN", line2: "BELT", x: 251.98, y: 405.03 },
  { text: "SOUTHERN DESERT", line2: "FLATS", x: 562.97, y: 528.06 },
  { text: "SOUTHERN", line2: "DEEP DESERT", x: 457.44, y: 659.16 },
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
  { id: "cif", name: "Central Interior Flats", band: [0.235, 0.41], tint: "#8fa59c" },
  { id: "cab", name: "Central Aolian Belt", band: [0.41, 0.565], tint: "#c49682" },
  { id: "sab", name: "Southern Aolian Belt", band: [0.565, 0.655], tint: "#a394a1" },
  { id: "sdf", name: "Southern Desert Flats", band: [0.655, 0.8], tint: "#c4a675" },
  { id: "sdd", name: "Southern Deep Desert", band: [0.8, 1.0], tint: "#94a3ad" },
  { id: "wes", name: "The Western Escarpments", band: null, wedge: true, tint: "#9aa37c" },
];

/** Terrain features copied verbatim (native SVG coords) from the source poster,
 * rendered inside the SVG_TO_VB group with desert fills + italic labels. */
export type TerrainShape =
  | { kind: "path"; d: string }
  | { kind: "ellipse"; cx: number; cy: number; rx: number; ry: number }
  | { kind: "circle"; cx: number; cy: number; r: number }
  | { kind: "rect"; x: number; y: number; w: number; h: number; transform: string };
export interface TerrainDef { name: string; shape: TerrainShape; label: { x: number; y: number; rot?: number } }
export const TERRAIN: TerrainDef[] = [
  { name: "The Watching Plain", shape: { kind: "rect", x: 532.8, y: 186.31, w: 54.66, h: 29.53, transform: "translate(18.75 -46.09) rotate(4.79)" }, label: { x: 552.58, y: 191.76, rot: 4.83 } },
  { name: "The Whisper Dunes", shape: { kind: "path", d: "M436.66,330.22c-2.57-1.17-5.21-2.4-7.1-4.5s-2.84-5.31-1.5-7.8c8.44.29,16.96-1.81,24.3-6,1.64-.94,3.25-1.99,5.07-2.51,1.98-.57,4.09-.48,6.13-.22,9.41,1.19,18.32,5.99,24.49,13.2,1.66,1.94,3.19,4.21,3.27,6.77s-1.83,5.31-4.38,5.26c7.35.22,14.71.43,22.06.65,3.08.09,6.2.19,9.14,1.09,3.42,1.05,6.45,3.13,9.88,4.18,5.29,1.62,11,.61,16.5,1.2,6.41.68,12.37,3.5,18.18,6.28,5.13,2.45,10.89,5.69,11.88,11.29.86,4.89-2.61,9.76-7.08,11.91s-9.68,2.1-14.6,1.48c-16.79-2.11-33.14-10.24-49.88-7.75-4.08.61-8.08,1.84-12.2,2.08s-8.59-.69-11.39-3.72c-2.65-2.86-3.78-7.46-7.47-8.73-5.52-1.91-10.37,5.5-16.2,5.24-.85-5.73-.31-16.63-3.61-21.43-2.84-4.14-11.14-5.78-15.48-7.95Z" }, label: { x: 459.27, y: 345.71, rot: -0.06 } },
  { name: "The Breather", shape: { kind: "rect", x: 173.45, y: 308.76, w: 112.04, h: 54.74, transform: "translate(-138.69 162.64) rotate(-30.45)" }, label: { x: 202.11, y: 359.56, rot: -38.7 } },
  { name: "The Mirror Flats", shape: { kind: "ellipse", cx: 438.74, cy: 513.92, rx: 132.55, ry: 46.23 }, label: { x: 402.41, y: 519.58 } },
  { name: "Ash Spiral", shape: { kind: "circle", cx: 359.7, cy: 623.14, r: 27.89 }, label: { x: 336.57, y: 625.66 } },
];

export interface RouteDef { id: string; label: string; kind: "solid" | "dashed"; color: string; via: string[] }
export const ROUTES: RouteDef[] = [
  { id: "spine", label: "Central Spine Run", kind: "solid", color: "#b5471f", via: ["nine-palms", "harrows-well", "stone-cross", "tithe", "kestrel", "redwater-reach", "low-sun"] },
  { id: "deadline", label: "Western Dead-Line", kind: "dashed", color: "#9c7530", via: ["glasswake", "amberline", "old-kestrel", "last-mile"] },
];

type Raw = [id: string, name: string, type: LocationType, region: string, px: number, py: number, heat: number, blurb: string, tracks?: Location["tracks"]];
// px,py are native coordinates read directly off the source survey SVG.
const RAW: Raw[] = [
  ["black-step", "The Black Step", "anomalous", "nhd", 385.92, 74.56, 2, "A fault in the high desert that travelers report walking around for hours and never crossing. The Engine logs no terrain here."],
  ["white-echo", "White Echo", "settlement", "nhd", 310.6, 110.83, 5, "A salt-bleached relay town. Half its population are listeners for caravans that never arrive."],
  ["spinewatch", "Spinewatch", "settlement", "nhd", 392.02, 143.59, 4, "Northern checkpoint on the Spine Run. Tariffs the Engine permits; everything else it does not."],
  ["gunmetal-row", "Gunmetal Row", "disputed", "nhd", 482.54, 95.65, 8, "An arms bazaar that moves whenever the Engine fixes its position. Nobody agrees where it is this season.", [{ id: "gr-raid", name: "Inspection Sweep", total: 4, filled: 1, caption: "Track fills → Compact seizes the cache; +3 Heat and a severed northern supplier." }]],
  ["nine-palms", "Nine Palms", "oasis", "cif", 200.96, 186.34, 3, "Agricultural outpost with engineered palms that should not still be alive. The produce moves north along the Spine without explanation."],
  ["harrows-well", "Harrow's Well", "oasis", "cif", 270.1, 177.8, 4, "A vertical oasis built around a deep borehole. Homes cling to the walls. Falling is the leading cause of death. The water is clean. The rent is not.", [{ id: "hw-bore", name: "Borehole Subsidence", total: 6, filled: 2, caption: "Track fills → the lower tiers flood-collapse; water turns brackish, and 600 residents are displaced upward." }]],
  ["stone-cross", "Stone Cross", "oasis", "cif", 329.98, 172.07, 6, "A former religious settlement turned neutral ground for negotiations. Violence here spikes Heat catastrophically. Everyone knows it. That is why it works.", [{ id: "sc-truce", name: "Neutral Ground Breakdown", total: 4, filled: 1, caption: "Track fills → the truce voids; every faction present settles old debts at once. Regional Heat +4." }]],
  ["tithe", "Tithe", "oasis", "cif", 390.98, 179.07, 5, "An oasis that taxes caravans brutally but fairly. Refusal means exile into the wastes. The math is simple enough that most pay.", [{ id: "tithe-toll", name: "Toll War", total: 4, filled: 0, caption: "Track fills → two caravan blocs stop paying and start shooting; the Spine clots for a season." }]],
  ["kestrel", "Kestrel", "oasis", "cif", 451.98, 182.07, 11, "The city that holds. Built inward rather than outward, Kestrel survives by refusing to grow. Its terraform core keeps forty thousand alive. Three powers share an uneasy authority: the Maintenance Conclave, the Caravan Compact, and the Sheriff.", [{ id: "kestrel-water", name: "Water Stability Collapse", total: 8, filled: 5, caption: "Track fills → rationing at 60% reduction, the Compact suspends all outbound routes, the Conclave enforces martial access. Heat +4 immediately." }, { id: "kestrel-power", name: "Conclave / Compact Standoff", total: 6, filled: 2, caption: "Track fills → the two powers stop cooperating; the Sheriff's mandate collapses and Kestrel runs on force." }]],
  ["redwater-reach", "Redwater Reach", "oasis", "cif", 526.98, 195.07, 7, "An oasis built around a failing desalination tower. Water is rationed by hour, not by person. The tower sometimes runs better after executions. No one has proven a connection.", [{ id: "rr-tower", name: "Desalination Tower Failure", total: 6, filled: 3, caption: "Track fills → the tower goes cold; the Reach has nine days of stored water and no ninth-day plan." }]],
  ["low-sun", "Low Sun", "oasis", "cif", 593.98, 202.07, 3, "A sunken city built into a shallow crater to escape windstorms. Permanent twilight. Known for mediators, not lawmen. Disputes resolved here tend to stay resolved."],
  ["dusthook", "Dusthook", "disputed", "cif", 375.65, 237.83, 6, "A black market that drifts between abandoned Spine sidings. Buy anything. Be seen buying it once."],
  ["sunken-array", "The Sunken Array", "technological", "cab", 469.82, 259.55, 7, "A half-buried Engine sensor field still drawing power. Standing near it makes instruments lie."],
  ["amberline", "Amberline", "dead", "cab", 301.91, 291.61, 2, "A dead oasis on the old dead-line route. Its wells gave out a generation ago; squatters drink what the dew condensers steal from the air."],
  ["old-kestrel", "Old Kestrel", "dead", "cab", 396.26, 293.48, 5, "The original Kestrel site, half-buried and officially non-viable. It still emits faint system pings. No one goes to find out why."],
  ["last-mile", "Last Mile", "dead", "cab", 572.58, 316.14, 3, "The terminal dead oasis of the eastern route. Where caravans that miscalculated their water are found, eventually."],
  ["the-ledger", "The Ledger", "settlement", "cab", 328.48, 327.27, 6, "A debt-broker stronghold. Every favor in the Belt is written down here, and the books are armed."],
  ["iron-mesa", "Iron Mesa", "settlement", "cab", 387.72, 379.69, 9, "A fortified mining outpost. Officially neutral. Unofficially armed to the teeth. One of the few places Verdant World ships still land.", [{ id: "im-arms", name: "Arms Escalation", total: 8, filled: 4, caption: "Track fills → the Mesa's neutrality ends; it picks a buyer and the Belt arms around it." }]],
  ["horizon-lock", "Horizon Lock", "technological", "wes", 176.42, 282.83, 4, "An automated Engine gate across the only graded pass west. It opens on a schedule no one has decoded."],
  ["glasswake", "Glasswake", "dead", "wes", 176.42, 396, 3, "A vitrified dead oasis — the sand fused to glass by something nobody recorded. Start of the western dead-line."],
  ["long-shade", "The Long Shade", "anomalous", "wes", 66.78, 427.83, 1, "A canyon that holds dusk at noon. Compasses and chronometers disagree with each other inside it."],
  ["pale-loom", "The Pale Loom", "anomalous", "wes", 154.28, 433.32, 2, "A structure of pale filament that grows on a schedule. The Engine flags it and does nothing about it."],
  ["black-tin", "Black Tin", "settlement", "sab", 282.28, 425.27, 5, "A smelter town that runs on scavenged hull plate. The air is bad. The work is steady. The two facts are related."],
  ["deep-choir", "The Deep Choir", "anomalous", "sab", 463.55, 438.3, 2, "A subsurface resonance that some hear as voices and others as math. Long exposure changes which one you hear."],
  ["spinefall", "Spinefall", "technological", "sab", 548.3, 436.37, 6, "A collapsed transit spine left mid-construction. Its automation never got the message to stop and keeps trying to finish."],
  ["salt-yards", "The Salt Yards", "settlement", "sdf", 328.82, 481.4, 5, "Open-air salt works worked by indenture and Debt. The Engine considers it economically efficient."],
  ["relay-7k", "Relay 7-K", "settlement", "sdf", 473.09, 463.42, 8, "A communications relay in the southern badlands. CIA advisories arrive here first. Sometimes altered.", [{ id: "r7k-tamper", name: "Signal Tampering", total: 6, filled: 2, caption: "Track fills → the relay starts editing advisories at scale; the whole southern Flats acts on lies." }]],
  ["null-point", "Null Point", "disputed", "sdf", 213.94, 538.71, 0, "A location where Heat never rises. Either nothing happens here, or nothing is recorded. Its position is never the same when people describe it."],
  ["quiet-vault", "The Quiet Vault", "disputed", "sdd", 214.03, 629.99, 4, "An underground facility rumored to store unfiltered Consensus Engine telemetry. Entry is described as a death sentence. Or worse.", [{ id: "qv-breach", name: "Containment Breach", total: 10, filled: 1, caption: "Track fills → raw telemetry leaks to the surface; the Engine reclassifies the whole Deep Desert as a correction zone." }]],
  ["silent-geometry", "The Silent Geometry", "anomalous", "sdd", 385.92, 690.39, 1, "Regular structures in the deep sand that pre-date human survey. Photographs of it never quite match each other."],
];

export const LOCATIONS: Location[] = z.array(locationSchema).parse(
  RAW.map(([id, name, type, region, px, py, heat, blurb, tracks]) => ({
    id, name, type, region, ...toXY(px, py), heat, blurb, tracks: tracks ?? [],
  })),
);

export const REGIONS = z.array(regionSchema).parse(
  REGION_BANDS.map((r) => ({ id: r.id, name: r.name })),
);

export const LOCATIONS_BY_ID: Record<string, Location> = Object.fromEntries(LOCATIONS.map((l) => [l.id, l]));
export const REGIONS_BY_ID: Record<string, { id: string; name: string }> = Object.fromEntries(REGIONS.map((r) => [r.id, r]));
