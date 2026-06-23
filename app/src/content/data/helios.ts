/**
 * The Helios Reach, system reference for the codex lore section. The inhabited
 * volume around Helios as the CIA weights it. Ordered star-outward; rendered as
 * an interactive orbital diagram (see features/codex/HeliosReach.tsx).
 */

export interface HeliosBody {
  id: string;
  name: string;
  epithet: string;
  type: string;
  /** CIA classification axes; null where withheld (Eidolon) or N/A. */
  continuity: number | null;
  population: number | null;
  /** Human-readable population figure, where recorded. */
  populationCount?: string;
  /** Descriptive entry, one string per paragraph. */
  body: string[];
  settlements?: string;
  function?: string;
  // ---- diagram geometry / styling (1000x380 viewBox) ----
  cx: number;
  r: number;
  fill: string;
  /** Extra upward offset for the label, to stagger crowded inner worlds. */
  labelDy?: number;
  /** Number of decorative moons to render (Hyperion). */
  moons?: number;
  /** Render a Saturn-style ring (Nereus). */
  ring?: boolean;
  /** Render as an asteroid belt rather than a disc (the Fracture Ring). */
  belt?: boolean;
}

export const HELIOS_BODIES: HeliosBody[] = [
  {
    id: "pyros",
    name: "Pyros",
    epithet: "Everything begins close to the fire.",
    type: "Mercury-like terrestrial world",
    continuity: 9,
    population: 2,
    body: [
      "Pyros is not a place people live. It is a place ships are made, a scorched rock wrapped in orbital industry: mirrors, solar arrays, manufacturing yards, automated shipyards. Humanity never intended to settle it permanently and did not.",
      "It builds the transit infrastructure of the Reach. Losing it would threaten ship construction and movement across every other world, which is why its function is weighted just below the capital itself. Its population carries almost no weight at all. The contradiction is not an error in the figures; it is the figures working correctly. Pyros is heavily fielded with the Maintained; what human presence remains is operational and replaceable.",
    ],
    settlements: "Solace Station (the largest structure in orbit, ships assembled and dismantled); Heliarch Yards (automated construction of transit infrastructure).",
    function: "Ship construction, solar harvesting, rare-metal processing, deep-system communications.",
    cx: 235, r: 8, fill: "#b9622e",
  },
  {
    id: "aurea",
    name: "Aurea",
    epithet: "The First Garden.",
    type: "Earthlike, Inner Verdant Pair",
    continuity: 10,
    population: 10,
    populationCount: "~4.2 billion",
    body: [
      "The oldest and wealthiest world in the Reach, and the only one weighted maximally on both axes. System governance, finance, and the major institutions reside here. This is the world in the recruitment material, the image every citizen is shown.",
      "Its prosperity is genuine. It is also conditional. Aurea does not go without; the overflow it cannot afford is shipped outward, to the Dry, to the outer stations, in the worst case to the Belt. The gardens thrive because the Maintained run and because the cost of that thriving lands somewhere the residents of Helian City never have to see. Aurea sits on the favorable side of the same indifference that governs the Dry.",
    ],
    settlements: "Helian City (unofficial capital; consensus agencies, major corporations, governance); Saint Marrow (educational megacity); Verdance (agriculture).",
    function: "Governance, finance, education, agriculture.",
    cx: 312, r: 13, fill: "#cf9a3c",
  },
  {
    id: "viridian",
    name: "Viridian",
    epithet: "Life perfected itself here.",
    type: "Earthlike, Inner Verdant Pair",
    continuity: 9,
    population: 9,
    populationCount: "~3.5 billion",
    body: [
      "Humanity's biological workshop. Most medical advances, food engineering, and ecological science originate here, among dense rainforests and engineered wetlands. It is beautiful. It is also among the most heavily regulated worlds in the Reach, protected on both axes precisely because what it produces is too valuable to expose to variance.",
    ],
    settlements: "Sylva Prime (capital, woven through colossal engineered trees); Bastion Delta (pharmaceutical center); Greenreach (bioindustrial district).",
    function: "Medicine, biotechnology, food engineering, ecology.",
    cx: 374, r: 12, fill: "#5f8f50", labelDy: 20,
  },
  {
    id: "the-dry",
    name: "The Dry",
    epithet: "The world that was promised tomorrow.",
    type: "Partially terraformed world",
    continuity: 5,
    population: 3,
    populationCount: "~350 million, though no one is certain anymore.",
    body: [
      "The Dry was meant to be the fifth garden. It never received the investment, and it became a transit world instead, thousands of oasis settlements connected by caravans and fragile infrastructure, stabilized by the Engine but never elevated by it.",
      "Its history is the throttle in slow motion. Terraforming was pushed harder than the model allowed; intake exceeded capacity; atmospheric draw crept upward. When the numbers stopped fitting, the Dry reported differently, draw smoothed, forecasts padded, overages reclassified. Then the variance crossed a line the Engine could not ignore, and the Dry was flagged not as dangerous but as unreliable, which is worse. What followed was restraint: narrowed transit, flattened budgets, raised thresholds. It failed because the system stopped believing it.",
      "The Dry is the only inhabited place in the Reach that has felt both of the system's mechanisms, throttle and erasure. Most of it was throttled. One node, Old Kestrel, was not.",
    ],
    settlements: "White Echo (first arcology; population vanished); Kestrel Oasis (anchor of the present Spine Run network); Old Kestrel (lost, still pinging).",
    function: "Transit, resource extraction, survival industries, caravan economies.",
    cx: 436, r: 10, fill: "#c0833f",
  },
  {
    id: "meridian",
    name: "Meridian",
    epithet: "The Forge World.",
    type: "Earthlike, Outer Verdant Pair (terraformed)",
    continuity: 10,
    population: 8,
    populationCount: "~2.8 billion",
    body: [
      "If Aurea governs the Reach, Meridian builds it. Ship components, transit spines, terraforming equipment, heavy manufacturing, the physical Reach is fabricated here. Its function is weighted equal to the capital; its people sit a step below. Meridian is terraformed onto a world that offered natural formations to work from, viable and productive and visibly dependent on the system that sustains it. The Maintained are fielded here in number.",
    ],
    settlements: "Atlas (largest industrial city in the Reach); Ironpoint (shipyard city); New Horizon (growing colonial hub).",
    function: "Heavy industry, manufacturing, ship construction, infrastructure.",
    cx: 498, r: 12, fill: "#9a8b6f", labelDy: 20,
  },
  {
    id: "caelus",
    name: "Caelus",
    epithet: "The Frontier Garden.",
    type: "Earthlike, Outer Verdant Pair (terraformed)",
    continuity: 7,
    population: 8,
    populationCount: "~1.6 billion",
    body: [
      "The youngest Verdant world, still being colonized. Its people are weighted above its function, the inverse of Pyros, because Caelus is an active investment whose value is still being established. Regional identities are stronger here and citizens tend toward independence. It is the one place in the Reach that still feels adventurous, which is to say the one place the system has not yet finished pricing.",
    ],
    settlements: "Waypoint (capital); Longfield (energy production); Crown Basin (frontier metropolis).",
    function: "Energy production, frontier colonization, experimental technologies.",
    cx: 560, r: 11, fill: "#6f9e6a",
  },
  {
    id: "eidolon",
    name: "Eidolon",
    epithet: "Nobody remembers when it stopped answering.",
    type: "Habitable world, classification unknown",
    continuity: null,
    population: null,
    body: [
      "At some point Eidolon ceased participating. The population did not disappear. The planet did not collapse. It withdrew. No power. No trade. No signals. No departures. No arrivals. The world remains in orbit, untouched.",
      "It is reachable in principle, and reached by no one who returns. Transit is regulated; the lanes do not route there; what enforces that is not described. Eidolon is the nearest object in the Reach to the profile of an annihilation event, total cessation, no recovery, no follow-up, sitting in the home system's own sky. No public classification exists. The Authority does not assign values to a world it cannot model.",
    ],
    settlements: "Unknown.",
    function: "Unknown.",
    cx: 622, r: 9, fill: "#3b3a44", labelDy: 20,
  },
  {
    id: "nereus",
    name: "Nereus",
    epithet: "The Fuel Ocean.",
    type: "Ice giant",
    continuity: 7,
    population: 3,
    body: [
      "The Reach's primary deuterium-harvesting world. Infrastructure is weighted well above the workers who tend it. The people here are long-duration labor, not residents.",
    ],
    settlements: "Blue Crown (largest fuel-processing station); Coldreach (long-duration worker habitat).",
    function: "Fuel extraction, storage, refining.",
    cx: 720, r: 18, fill: "#5b86a6", ring: true,
  },
  {
    id: "hyperion",
    name: "Hyperion",
    epithet: "The Giant.",
    type: "Gas giant",
    continuity: 9,
    population: 4,
    body: [
      "The largest body in the Reach and the deepest source of its fuel. Its continuity weight is high for one reason: without fuel, everything else stops.",
      "Hyperion has moons, perhaps five to eight; perhaps two or three are habitable. They are not defined here. That is left to the GM.",
    ],
    settlements: "Shepherd Array (orbital refinery network); Titan Gate (deepest fuel-harvesting station).",
    function: "Fuel harvesting and refining.",
    cx: 852, r: 26, fill: "#b7975c", moons: 4,
  },
  {
    id: "fracture-ring",
    name: "The Fracture Ring",
    epithet: "The farther you go, the cheaper life becomes.",
    type: "Outermost region, the Belt",
    continuity: 4,
    population: 1,
    body: [
      "Millions of rocks, thousands of stations, hundreds of settlements. Most do not survive. The Belt is an extraction zone with a human interface, classified as replaceable infrastructure, and the classification is not metaphorical.",
      "The Belt runs on people because, out here, people are cheaper than maintaining the Maintained in a hostile environment. High mortality does not destabilize it: workers are transient, populations do not root, participation is contractual rather than communal. A dead worker creates no absence the system must answer; a missing shipment does. The Belt never revolts because revolt requires continuity, and the Belt is kept volatile but incoherent, unrest that cannot synchronize cannot escalate.",
      "Everyone on the Dry knows what the Belt represents. It is where you go when you need credits now, can no longer afford to wait, and have stopped believing stabilization will come. It is not hell. It is the future the system offers when patience runs out.",
    ],
    settlements: "Drift (largest freeport); Blackwake (salvager city inside a hollow asteroid); Mercy's End (outlaw port).",
    function: "Mining, salvage, illegal trade, frontier expansion.",
    cx: 958, r: 0, fill: "#8a7b66", belt: true,
  },
];
