/* ============================================================
   DEAD ORBIT DECAY — THE DRY · REGION MAP DATA + STORE
   Transcribed from the Quickstart Guide's "Major Regions and
   Locations" plate. Coordinates are the source pixel positions
   (1400x1218 image, disc center ~565,600 r~475); toXY() maps them
   into a clean 1000x1000 viewBox disc (center 500,500 r 460).
   ============================================================ */
(function () {
  const SRC = { cx: 565, cy: 600, r: 475 };
  const VB = { cx: 500, cy: 500, r: 460 };
  function toXY(px, py) {
    return {
      x: VB.cx + ((px - SRC.cx) / SRC.r) * VB.r,
      y: VB.cy + ((py - SRC.cy) / SRC.r) * VB.r,
    };
  }

  /* ---- LOCATION TYPES (the map legend) ---- */
  const TYPES = {
    oasis:         { label: "Oasis",                       color: "#6f8a4e", shape: "dot" },
    settlement:    { label: "Settlement / Stronghold",     color: "#b5471f", shape: "dot" },
    dead:          { label: "Dead Oasis",                  color: "#837868", shape: "ring" },
    technological: { label: "Technological Locale",        color: "#8a5aa0", shape: "dot" },
    anomalous:     { label: "Alien / Anomalous",           color: "#14110e", shape: "dot" },
    disputed:      { label: "Hidden / Moving / Disputed",  color: "#d8a23e", shape: "diamond" },
  };

  /* ---- REGIONS (colored bands, top→bottom; Escarpments = left wedge) ---- */
  /* y1/y2 are viewBox bands; tint is a dusty base hue blended over desert. */
  const REGIONS = [
    { id: "nhd", name: "Northern High Desert", band: [0, 0.235],     tint: "#cdb079" },
    { id: "cif", name: "Central Interior Flats", band: [0.235, 0.41], tint: "#8fa59c" },
    { id: "cab", name: "Central Aolian Belt", band: [0.41, 0.565],    tint: "#c49682" },
    { id: "sab", name: "Southern Aolian Belt", band: [0.565, 0.655],  tint: "#a394a1" },
    { id: "sdf", name: "Southern Desert Flats", band: [0.655, 0.80],  tint: "#c4a675" },
    { id: "sdd", name: "Southern Deep Desert", band: [0.80, 1.0],     tint: "#94a3ad" },
    { id: "wes", name: "The Western Escarpments", band: null, wedge: true, tint: "#9aa37c" },
  ];

  /* ---- PRESSURE TRACKS (attach to a location) ----
     size 4 minor / 6 serious / 8 major / 10 imminent collapse. */
  const L = (id, name, type, region, px, py, heat, blurb, tracks) =>
    ({ id, name, type, region, ...toXY(px, py), heat, blurb, tracks: tracks || [] });

  const LOCATIONS = [
    /* NORTHERN HIGH DESERT */
    L("black-step", "The Black Step", "anomalous", "nhd", 645, 178, 2,
      "A fault in the high desert that travelers report walking around for hours and never crossing. The Engine logs no terrain here."),
    L("white-echo", "White Echo", "settlement", "nhd", 543, 238, 5,
      "A salt-bleached relay town. Half its population are listeners for caravans that never arrive."),
    L("spinewatch", "Spinewatch", "settlement", "nhd", 626, 290, 4,
      "Northern checkpoint on the Spine Run. Tariffs the Engine permits; everything else it does not."),
    L("gunmetal-row", "Gunmetal Row", "disputed", "nhd", 757, 222, 8,
      "An arms bazaar that moves whenever the Engine fixes its position. Nobody agrees where it is this season.",
      [{ id: "gr-raid", name: "Inspection Sweep", total: 4, filled: 1,
         caption: "Track fills → Compact seizes the cache; +3 Heat and a severed northern supplier." }]),

    /* CENTRAL INTERIOR FLATS — the Central Spine Run */
    L("nine-palms", "Nine Palms", "oasis", "cif", 397, 335, 3,
      "Agricultural outpost with engineered palms that should not still be alive. The produce moves north along the Spine without explanation."),
    L("harrows-well", "Harrow's Well", "oasis", "cif", 487, 348, 4,
      "A vertical oasis built around a deep borehole. Homes cling to the walls. Falling is the leading cause of death. The water is clean. The rent is not.",
      [{ id: "hw-bore", name: "Borehole Subsidence", total: 6, filled: 2,
         caption: "Track fills → the lower tiers flood-collapse; water turns brackish, and 600 residents are displaced upward." }]),
    L("stone-cross", "Stone Cross", "oasis", "cif", 568, 318, 6,
      "A former religious settlement turned neutral ground for negotiations. Violence here spikes Heat catastrophically. Everyone knows it. That is why it works.",
      [{ id: "sc-truce", name: "Neutral Ground Breakdown", total: 4, filled: 1,
         caption: "Track fills → the truce voids; every faction present settles old debts at once. Regional Heat +4." }]),
    L("tithe", "Tithe", "oasis", "cif", 642, 349, 5,
      "An oasis that taxes caravans brutally but fairly. Refusal means exile into the wastes. The math is simple enough that most pay.",
      [{ id: "tithe-toll", name: "Toll War", total: 4, filled: 0,
         caption: "Track fills → two caravan blocs stop paying and start shooting; the Spine clots for a season." }]),
    L("kestrel", "Kestrel", "oasis", "cif", 716, 330, 11,
      "The city that holds. Built inward rather than outward, Kestrel survives by refusing to grow. Its terraform core keeps forty thousand alive. Three powers share an uneasy authority: the Maintenance Conclave, the Caravan Compact, and the Sheriff.",
      [{ id: "kestrel-water", name: "Water Stability Collapse", total: 8, filled: 5,
         caption: "Track fills → rationing at 60% reduction, the Compact suspends all outbound routes, the Conclave enforces martial access. Heat +4 immediately." },
       { id: "kestrel-power", name: "Conclave / Compact Standoff", total: 6, filled: 2,
         caption: "Track fills → the two powers stop cooperating; the Sheriff's mandate collapses and Kestrel runs on force." }]),
    L("redwater-reach", "Redwater Reach", "oasis", "cif", 808, 355, 7,
      "An oasis built around a failing desalination tower. Water is rationed by hour, not by person. The tower sometimes runs better after executions. No one has proven a connection.",
      [{ id: "rr-tower", name: "Desalination Tower Failure", total: 6, filled: 3,
         caption: "Track fills → the tower goes cold; the Reach has nine days of stored water and no ninth-day plan." }]),
    L("low-sun", "Low Sun", "oasis", "cif", 900, 353, 3,
      "A sunken city built into a shallow crater to escape windstorms. Permanent twilight. Known for mediators, not lawmen. Disputes resolved here tend to stay resolved."),
    L("dusthook", "Dusthook", "disputed", "cif", 617, 400, 6,
      "A black market that drifts between abandoned Spine sidings. Buy anything. Be seen buying it once."),

    /* CENTRAL AOLIAN BELT */
    L("sunken-array", "The Sunken Array", "technological", "cab", 668, 452, 7,
      "A half-buried Engine sensor field still drawing power. Standing near it makes instruments lie."),
    L("amberline", "Amberline", "dead", "cab", 527, 465, 2,
      "A dead oasis on the old dead-line route. Its wells gave out a generation ago; squatters drink what the dew condensers steal from the air."),
    L("old-kestrel", "Old Kestrel", "dead", "cab", 650, 470, 5,
      "The original Kestrel site, half-buried and officially non-viable. It still emits faint system pings. No one goes to find out why."),
    L("last-mile", "Last Mile", "dead", "cab", 858, 486, 3,
      "The terminal dead oasis of the eastern route. Where caravans that miscalculated their water are found, eventually."),
    L("the-ledger", "The Ledger", "settlement", "cab", 540, 520, 6,
      "A debt-broker stronghold. Every favor in the Belt is written down here, and the books are armed."),
    L("iron-mesa", "Iron Mesa", "settlement", "cab", 633, 577, 9,
      "A fortified mining outpost. Officially neutral. Unofficially armed to the teeth. One of the few places Verdant World ships still land.",
      [{ id: "im-arms", name: "Arms Escalation", total: 8, filled: 4,
         caption: "Track fills → the Mesa's neutrality ends; it picks a buyer and the Belt arms around it." }]),

    /* WESTERN ESCARPMENTS */
    L("horizon-lock", "Horizon Lock", "technological", "wes", 370, 452, 4,
      "An automated Engine gate across the only graded pass west. It opens on a schedule no one has decoded."),
    L("glasswake", "Glasswake", "dead", "wes", 345, 613, 3,
      "A vitrified dead oasis — the sand fused to glass by something nobody recorded. Start of the western dead-line."),
    L("long-shade", "The Long Shade", "anomalous", "wes", 232, 635, 1,
      "A canyon that holds dusk at noon. Compasses and chronometers disagree with each other inside it."),
    L("pale-loom", "The Pale Loom", "anomalous", "wes", 345, 658, 2,
      "A structure of pale filament that grows on a schedule. The Engine flags it and does nothing about it."),

    /* SOUTHERN AOLIAN BELT */
    L("black-tin", "Black Tin", "settlement", "sab", 508, 650, 5,
      "A smelter town that runs on scavenged hull plate. The air is bad. The work is steady. The two facts are related."),
    L("deep-choir", "The Deep Choir", "anomalous", "sab", 707, 650, 2,
      "A subsurface resonance that some hear as voices and others as math. Long exposure changes which one you hear."),
    L("spinefall", "Spinefall", "technological", "sab", 838, 648, 6,
      "A collapsed transit spine left mid-construction. Its automation never got the message to stop and keeps trying to finish."),

    /* SOUTHERN DESERT FLATS */
    L("salt-yards", "The Salt Yards", "settlement", "sdf", 565, 712, 5,
      "Open-air salt works worked by indenture and Debt. The Engine considers it economically efficient."),
    L("relay-7k", "Relay 7-K", "settlement", "sdf", 762, 706, 8,
      "A communications relay in the southern badlands. CIA advisories arrive here first. Sometimes altered.",
      [{ id: "r7k-tamper", name: "Signal Tampering", total: 6, filled: 2,
         caption: "Track fills → the relay starts editing advisories at scale; the whole southern Flats acts on lies." }]),
    L("null-point", "Null Point", "disputed", "sdf", 418, 775, 0,
      "A location where Heat never rises. Either nothing happens here, or nothing is recorded. Its position is never the same when people describe it."),

    /* SOUTHERN DEEP DESERT */
    L("quiet-vault", "The Quiet Vault", "disputed", "sdd", 415, 890, 4,
      "An underground facility rumored to store unfiltered Consensus Engine telemetry. Entry is described as a death sentence. Or worse.",
      [{ id: "qv-breach", name: "Containment Breach", total: 10, filled: 1,
         caption: "Track fills → raw telemetry leaks to the surface; the Engine reclassifies the whole Deep Desert as a correction zone." }]),
    L("silent-geometry", "The Silent Geometry", "anomalous", "sdd", 632, 962, 1,
      "Regular structures in the deep sand that pre-date human survey. Photographs of it never quite match each other."),
  ];

  /* ---- TERRAIN FEATURES (non-interactive shapes + italic labels) ---- */
  const TERRAIN = [
    { name: "The Watching Plain", kind: "rect", px: 845, py: 345, w: 0.10, h: 0.04, rot: -4,
      note: "Signal-dead expanse. Heat never rises here, even after violence." },
    { name: "The Breather", kind: "rect", px: 432, py: 522, w: 0.13, h: 0.055, rot: -32 },
    { name: "The Whisper Dunes", kind: "blob", px: 788, py: 535, w: 0.13, h: 0.06 },
    { name: "The Mirror Flats", kind: "ellipse", px: 695, py: 752, w: 0.17, h: 0.085 },
    { name: "Ash Spiral", kind: "circle", px: 590, py: 883, w: 0.045, h: 0.045 },
  ];

  /* ---- ROUTES ---- */
  const ROUTES = [
    { id: "spine", label: "Central Spine Run", kind: "solid", color: "#b5471f",
      via: ["nine-palms", "harrows-well", "stone-cross", "tithe", "kestrel", "redwater-reach", "low-sun"] },
    { id: "deadline", label: "Western Dead-Line", kind: "dashed", color: "#9c7530",
      via: ["glasswake", "amberline", "old-kestrel", "last-mile"] },
  ];

  /* ---- HEAT STATES (mirror HeatGauge zones) ---- */
  const HEAT_ZONES = [
    { name: "Dormant",      max: 4,  color: "#5a504a" },
    { name: "Warm",         max: 9,  color: "#c08a2e" },
    { name: "Hot",          max: 14, color: "#c85d30" },
    { name: "Critical",     max: 19, color: "#9e2a17" },
    { name: "Intervention", max: 24, color: "#d8a23e" },
  ];
  const HEAT_CAP = 24;
  function heatState(v) {
    const c = Math.max(0, Math.min(v, HEAT_CAP));
    const i = HEAT_ZONES.findIndex(z => c <= z.max);
    const idx = i < 0 ? HEAT_ZONES.length - 1 : i;
    return { ...HEAT_ZONES[idx], idx };
  }

  const byId = {};
  LOCATIONS.forEach(l => (byId[l.id] = l));
  const regionById = {};
  REGIONS.forEach(r => (regionById[r.id] = r));

  /* Region Heat is DERIVED from its locations: as more places in a region
     go Hot, the region escalates (per the GM's model). */
  function regionHeat(regionId, heatMap) {
    const locs = LOCATIONS.filter(l => l.region === regionId);
    if (!locs.length) return 0;
    const vals = locs.map(l => heatMap[l.id] ?? l.heat);
    const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
    const hot = vals.filter(v => v >= 10 && v <= 14).length;
    const crit = vals.filter(v => v >= 15).length;
    return Math.max(0, Math.min(Math.round(mean + 2 * hot + 3.5 * crit), HEAT_CAP));
  }

  /* ============================================================
     SHARED PERSISTENT STORE (one source of truth for all skins)
     ============================================================ */
  const KEY = "dod-region-map-v1";
  function defaults() {
    const heat = {}, pressure = {};
    LOCATIONS.forEach(l => {
      heat[l.id] = l.heat;
      l.tracks.forEach(t => (pressure[t.id] = t.filled));
    });
    return { heat, pressure, selected: "kestrel" };
  }
  function load() {
    const base = defaults();
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "{}");
      if (raw.heat) Object.assign(base.heat, raw.heat);
      if (raw.pressure) Object.assign(base.pressure, raw.pressure);
      if (raw.selected && byId[raw.selected]) base.selected = raw.selected;
    } catch (e) { /* fresh */ }
    return base;
  }

  let state = load();
  let snap = state;            // identity changes only on mutation
  const subs = new Set();
  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  function emit() {
    snap = { ...state };
    persist();
    subs.forEach(fn => fn());
  }
  const Store = {
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    get() { return snap; },
    select(id) { if (state.selected !== id) { state.selected = id; emit(); } },
    setHeat(id, v) {
      const nv = Math.max(0, Math.min(Math.round(v), HEAT_CAP));
      state.heat = { ...state.heat, [id]: nv };
      emit();
    },
    bumpHeat(id, d) { this.setHeat(id, (state.heat[id] ?? 0) + d); },
    setPressure(tid, v, total) {
      const nv = Math.max(0, Math.min(Math.round(v), total));
      state.pressure = { ...state.pressure, [tid]: nv };
      emit();
    },
    bumpPressure(tid, d, total) { this.setPressure(tid, (state.pressure[tid] ?? 0) + d, total); },
    reset() { state = defaults(); emit(); },
  };

  window.RegionMapData = {
    toXY, TYPES, REGIONS, LOCATIONS, TERRAIN, ROUTES,
    HEAT_ZONES, HEAT_CAP, heatState, regionHeat,
    byId, regionById, VB,
  };
  window.RegionStore = Store;
})();
