import React from "react";
import { Button, ConfirmButton, Tag, Divider, HeatGauge, PressureTrack } from "@/ui";
import { LOCATIONS, LOCATIONS_BY_ID, LOCATION_TYPES, REGION_BANDS, REGIONS_BY_ID, ROUTES, INTRIGUE_BY_ID } from "@/content/data/regions";
import type { LocationType } from "@/content/schema/world";
import { HEAT_ZONES, heatState, clampHeat, HEAT_CAP } from "@/game/heat";
import { isTrackFull } from "@/game/pressure";
import { useRegionStore, regionHeatFor, regionPressureFor, locationHeat, type CustomTrack } from "@/lib/stores/regionStore";
import { useCustomLocations, type CustomLocation } from "@/lib/stores/customLocationsStore";
import { PRESSURE_REGION_CAP } from "@/game/region";
import { ORIENTATIONS, type Orientation, type MoralProfile } from "@/game/morality";
import { toast } from "@/lib/stores/toastStore";
import { logEvent } from "@/lib/stores/eventLog";
import type { BandCrossing } from "@/lib/stores/regionStore";

/** Report a region rising into a new band and the Pressure it advanced. */
function reportCrossing(x: BandCrossing | null) {
  if (!x) return;
  const where = REGIONS_BY_ID[x.region]?.name ?? x.region;
  const msg = x.trackName
    ? `${where} rose to ${x.band}. Pressure advanced: ${x.trackName}.`
    : `${where} rose to ${x.band}. No Pressure Track had room; establish a regional response.`;
  toast.warn(msg);
  logEvent("heat", where, `Regional Heat rose into ${x.band}.`);
  if (x.trackName) logEvent("pressure", where, `Pressure advanced: ${x.trackName}.`);
}

const mono = (extra?: React.CSSProperties): React.CSSProperties => ({ fontFamily: "var(--font-mono)", ...extra });
const code = (id: string) => "FD-DRY-" + id.toUpperCase().replace(/-/g, "");
const connectedRoutes = (id: string) => ROUTES.filter((r) => r.via.includes(id));

function MiniHeatBar({ value, height = 6 }: { value: number; height?: number }) {
  const v = clampHeat(value);
  return (
    <div style={{ display: "flex", gap: "2px", height }}>
      {HEAT_ZONES.map((z, i) => {
        const lo = i === 0 ? 0 : HEAT_ZONES[i - 1].max + 1;
        const span = z.max - lo + 1;
        const lit = v >= lo;
        return <span key={z.name} style={{ flex: span, background: lit ? z.colorVar : "var(--ink-800)", opacity: lit ? (v <= z.max ? 1 : 0.5) : 1, border: `1px solid ${lit ? z.colorVar : "var(--ink-700)"}` }} />;
      })}
    </div>
  );
}

/** A labeled dossier note (Generates / Faction / GM Use) in the Location File. */
function DossierNote({ label, body, accent }: { label: string; body: string; accent?: boolean }) {
  return (
    <div style={{ borderLeft: `2px solid ${accent ? "var(--signal-amber-dim, var(--rust-500))" : "var(--ink-600)"}`, paddingLeft: "10px" }}>
      <span style={mono({ fontSize: "9px", letterSpacing: "0.18em", textTransform: "uppercase", color: accent ? "var(--rust-400)" : "var(--text-muted)" })}>{label}</span>
      <p style={{ margin: "3px 0 0", fontFamily: "var(--font-body)", fontSize: "12px", lineHeight: 1.55, color: "var(--text-faint)" }}>{body}</p>
    </div>
  );
}

/** Inline form to add a new custom pressure track. */
function AddTrackForm({ locationId, onAdd }: { locationId: string; onAdd: (t: CustomTrack) => void }) {
  const [open, setOpen] = React.useState(false);
  const [name, setName] = React.useState("");
  const [total, setTotal] = React.useState<4 | 6 | 8 | 10>(8);
  const [caption, setCaption] = React.useState("");

  const submit = () => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd({ id: `custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, locationId, name: trimmed, total, caption: caption.trim() || undefined });
    setName(""); setCaption(""); setTotal(8); setOpen(false);
  };

  const inp = (extra?: React.CSSProperties): React.CSSProperties => ({
    background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-100)",
    fontFamily: "var(--font-mono)", fontSize: "11px", padding: "4px 6px", width: "100%", ...extra,
  });

  if (!open) {
    return (
      <Button size="sm" variant="secondary" onClick={() => setOpen(true)}>+ Add Track</Button>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px", padding: "10px", background: "var(--ink-900)", border: "1px solid var(--ink-700)" }}>
      <span style={mono({ fontSize: "9px", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--rust-400)" })}>New Pressure Track</span>
      <input style={inp()} placeholder="Track name" aria-label="Pressure track name" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
      <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
        <span style={mono({ fontSize: "10px", color: "var(--text-muted)", whiteSpace: "nowrap" })}>Segments</span>
        <select value={total} onChange={(e) => setTotal(Number(e.target.value) as 4 | 6 | 8 | 10)} aria-label="Track segments" style={inp({ width: "auto" })}>
          {([4, 6, 8, 10] as const).map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
      </div>
      <input style={inp()} placeholder="Caption (optional)" aria-label="Track caption (optional)" value={caption} onChange={(e) => setCaption(e.target.value)} maxLength={120} />
      <div style={{ display: "flex", gap: "6px" }}>
        <Button size="sm" onClick={submit} disabled={!name.trim()}>Add</Button>
        <Button size="sm" variant="secondary" onClick={() => setOpen(false)}>Cancel</Button>
      </div>
    </div>
  );
}

/** Heat adjust + Pressure controls + dossier for the selected location. */
/** Editable file for a GM-authored homebrew location. */
function CustomLocationDetail({ loc }: { loc: CustomLocation }) {
  const update = useCustomLocations((s) => s.update);
  const remove = useCustomLocations((s) => s.remove);
  const { select, pressure, bumpPressure, customTracks, addCustomTrack, removeCustomTrack } = useRegionStore();
  const tracks = customTracks.filter((t) => t.locationId === loc.id);
  const inp: React.CSSProperties = { background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "6px 8px", fontFamily: "var(--font-body)", fontSize: "13px", width: "100%" };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <Tag variant="rust" size="sm">Homebrew</Tag>
        <span style={mono({ fontSize: "10px", letterSpacing: "0.16em", color: "var(--text-faint)" })}>GM-AUTHORED</span>
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <span className="dod-label">Name</span>
        <input style={inp} value={loc.name} aria-label="Location name" onChange={(e) => update(loc.id, { name: e.target.value })} />
      </label>
      <div style={{ display: "flex", gap: "8px" }}>
        <label style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
          <span className="dod-label">Type</span>
          <select style={inp} value={loc.type} aria-label="Location type" onChange={(e) => update(loc.id, { type: e.target.value as LocationType })}>
            {(Object.keys(LOCATION_TYPES) as LocationType[]).map((t) => <option key={t} value={t}>{LOCATION_TYPES[t].label}</option>)}
          </select>
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: "4px", flex: 1 }}>
          <span className="dod-label">Region</span>
          <select style={inp} value={loc.region} aria-label="Location region" onChange={(e) => update(loc.id, { region: e.target.value })}>
            {REGION_BANDS.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
          </select>
        </label>
      </div>
      <label style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
        <span className="dod-label">File</span>
        <textarea style={{ ...inp, minHeight: 80, resize: "vertical" }} value={loc.blurb} placeholder="What is this place, and why does it matter?" aria-label="Location description" onChange={(e) => update(loc.id, { blurb: e.target.value })} />
      </label>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
          <span className="dod-label">Heat · {heatState(loc.heat).name}</span>
          <span style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            <span style={mono({ fontSize: "13px", color: "var(--bone-200)" })}>{clampHeat(loc.heat)}</span>
            <Button size="sm" variant="secondary" aria-label="Lower Heat" onClick={() => update(loc.id, { heat: clampHeat(loc.heat - 1) })}>−</Button>
            <Button size="sm" variant="danger" aria-label="Raise Heat" onClick={() => update(loc.id, { heat: clampHeat(loc.heat + 1) })}>+</Button>
          </span>
        </div>
        <MiniHeatBar value={loc.heat} />
      </div>

      <Divider label="Pressure" />
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {tracks.length === 0 ? (
          <p style={mono({ fontSize: "11px", color: "var(--text-faint)", margin: 0 })}>No Pressure Tracks here yet.</p>
        ) : (
          tracks.map((t) => {
            const f = pressure[t.id] ?? 0;
            const full = isTrackFull(f, t.total);
            return (
              <div key={t.id} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <PressureTrack label={t.name} filled={f} total={t.total} variant={full ? "heat" : "pressure"} size="sm" />
                <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                  <Button size="sm" variant="secondary" aria-label={`Lower ${t.name} pressure`} onClick={() => bumpPressure(t.id, -1, t.total)}>−</Button>
                  <Button size="sm" onClick={() => bumpPressure(t.id, +1, t.total)}>Advance</Button>
                  {full && <Tag variant="danger" dot size="sm">Track Filled</Tag>}
                  <Button size="sm" variant="danger" aria-label={`Delete ${t.name} track`} onClick={() => removeCustomTrack(t.id)}>Delete</Button>
                </div>
                {t.caption && <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: "11.5px", lineHeight: 1.5, color: full ? "#d8755f" : "var(--text-faint)" }}>{t.caption}</p>}
              </div>
            );
          })
        )}
        <AddTrackForm locationId={loc.id} onAdd={addCustomTrack} />
      </div>

      <ConfirmButton variant="ghost" size="sm" confirmLabel="Confirm delete" onConfirm={() => { remove(loc.id); select(null); }}>Delete location</ConfirmButton>
    </div>
  );
}

export function DetailPanel() {
  const { selected, heat, localPattern, pressure, bumpHeat, bumpLocalPattern, propagate, bumpPressure, morality, setMorality, customTracks, addCustomTrack, removeCustomTrack, hiddenTracks, hideTrack, restoreTrack } = useRegionStore();
  const customLocations = useCustomLocations((s) => s.locations);

  // Homebrew location selected → show its editable file.
  const custom = selected ? customLocations.find((l) => l.id === selected) : undefined;
  if (custom) return <CustomLocationDetail loc={custom} />;

  // Guard against a stale persisted id pointing at a location that no longer
  // exists in the seed data, otherwise the deref below white-screens the tab.
  if (!selected || !LOCATIONS_BY_ID[selected]) {
    return (
      <div style={{ padding: "28px 18px", textAlign: "center" }}>
        <p style={mono({ fontSize: "11px", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" })}>No node selected</p>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "12px", color: "var(--text-faint)", marginTop: "8px" }}>
          Select a location on the disc to read its file, track Heat, and advance Pressure.
        </p>
      </div>
    );
  }

  const loc = LOCATIONS_BY_ID[selected];
  const type = LOCATION_TYPES[loc.type];
  const region = REGIONS_BY_ID[loc.region];
  const routes = connectedRoutes(selected);
  const v = locationHeat(heat, selected);
  const pat = localPattern[selected] ?? 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px" }}>
          <span style={mono({ fontSize: "10px", letterSpacing: "0.2em", color: "var(--rust-400)" })}>{code(loc.id)}</span>
          <Tag variant="neutral" size="sm">
            <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
              <span style={{ width: 7, height: 7, borderRadius: loc.type === "disputed" ? 0 : 999, transform: loc.type === "disputed" ? "rotate(45deg)" : "none", background: type.color, display: "inline-block" }} />
              {type.label}
            </span>
          </Tag>
        </div>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.01em", lineHeight: 0.95, fontSize: "30px", color: "var(--bone-50)" }}>{loc.name}</h2>
        <span style={mono({ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-muted)" })}>{region.name}</span>
      </div>

      <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: "13.5px", lineHeight: 1.6, color: "var(--text-body)" }}>{loc.blurb}</p>

      {(loc.generates || loc.faction || loc.gm) && (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
          {loc.generates && <DossierNote label="Generates" body={loc.generates} />}
          {loc.faction && <DossierNote label="Faction" body={loc.faction} />}
          {loc.gm && <DossierNote label="GM Use" body={loc.gm} accent />}
        </div>
      )}

      <Divider label="Local Heat" />
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        <HeatGauge value={v} region={loc.name} />
        <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
          <span style={mono({ fontSize: "10px", letterSpacing: "0.16em", color: "var(--text-muted)", textTransform: "uppercase", marginRight: "2px" })}>Action</span>
          <Button size="sm" variant="secondary" aria-label={`Lower Local Action Heat by 5 at ${loc.name}`} onClick={() => bumpHeat(selected, -5)}>−5</Button>
          <Button size="sm" variant="secondary" aria-label={`Lower Local Action Heat by 1 at ${loc.name}`} onClick={() => bumpHeat(selected, -1)}>−1</Button>
          <Button size="sm" variant="danger" aria-label={`Raise Local Action Heat by 1 at ${loc.name}`} onClick={() => bumpHeat(selected, +1)}>+1</Button>
          <Button size="sm" variant="danger" aria-label={`Raise Local Action Heat by 5 at ${loc.name}`} onClick={() => bumpHeat(selected, +5)}>+5</Button>
        </div>
        {/* Pattern Heat is recognition of a repeated method; it never cools naturally. */}
        <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
          <span style={mono({ fontSize: "10px", letterSpacing: "0.16em", color: "var(--text-muted)", textTransform: "uppercase", marginRight: "2px" })}>Pattern</span>
          <Button size="sm" variant="secondary" aria-label={`Lower Local Pattern Heat at ${loc.name}`} onClick={() => bumpLocalPattern(selected, -1)}>−1</Button>
          <span style={mono({ fontSize: "13px", color: pat > 0 ? "var(--heat-400)" : "var(--text-faint)", minWidth: 18, textAlign: "center" })}>{pat}</span>
          <Button size="sm" variant="danger" aria-label={`Raise Local Pattern Heat at ${loc.name}`} onClick={() => bumpLocalPattern(selected, +1)}>+1</Button>
          <span style={mono({ fontSize: "9px", color: "var(--text-faint)", marginLeft: "4px" })}>NEVER COOLS</span>
        </div>
        {/* Propagation: local points reach the region only once a connected response exists. */}
        <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
          <Button size="sm" variant="secondary" disabled={v <= 0 && pat <= 0}
            title="Another location, system, or authority is responding: carry one point of each axis to the region."
            aria-label={`Propagate Heat from ${loc.name} to its region`}
            onClick={() => {
              const carried = { action: v > 0 ? 1 : 0, pattern: pat > 0 ? 1 : 0 };
              const crossing = propagate(selected, loc.region, carried);
              const bits = [carried.action && `${carried.action} Action`, carried.pattern && `${carried.pattern} Pattern`].filter(Boolean).join(" + ");
              logEvent("heat", loc.name, `Propagated ${bits} Heat to ${REGIONS_BY_ID[loc.region]?.name ?? loc.region}.`);
              reportCrossing(crossing);
            }}>
            Propagate → {REGIONS_BY_ID[loc.region]?.name ?? "region"}
          </Button>
          <span style={mono({ fontSize: "9px", color: "var(--text-faint)" })}>LOCAL POINTS STAY</span>
        </div>
      </div>

      <Divider label="Pressure" />
      {(() => {
        const locCustomTracks = customTracks.filter((t) => t.locationId === selected);
        const seededTracks = loc.tracks.filter((t) => !hiddenTracks.includes(t.id));
        const hiddenSeeded = loc.tracks.filter((t) => hiddenTracks.includes(t.id));
        const hasAny = seededTracks.length > 0 || locCustomTracks.length > 0;
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {hasAny ? (
              <>
                {seededTracks.map((t) => {
                  const f = pressure[t.id] ?? t.filled;
                  const full = isTrackFull(f, t.total);
                  return (
                    <div key={t.id} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <PressureTrack label={t.name} filled={f} total={t.total} variant={full ? "heat" : "pressure"} size="sm" />
                      <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                        <Button size="sm" variant="secondary" aria-label={`Lower ${t.name} pressure`} onClick={() => bumpPressure(t.id, -1, t.total)}>−</Button>
                        <Button size="sm" onClick={() => bumpPressure(t.id, +1, t.total)}>Advance</Button>
                        {full && <Tag variant="danger" dot size="sm">Track Filled</Tag>}
                        <Button size="sm" variant="danger" aria-label={`Delete ${t.name} track`} onClick={() => hideTrack(t.id)}>Delete</Button>
                      </div>
                      <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: "11.5px", lineHeight: 1.5, color: full ? "#d8755f" : "var(--text-faint)" }}>{t.caption}</p>
                    </div>
                  );
                })}
                {locCustomTracks.map((t) => {
                  const f = pressure[t.id] ?? 0;
                  const full = isTrackFull(f, t.total);
                  return (
                    <div key={t.id} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <PressureTrack label={t.name} filled={f} total={t.total} variant={full ? "heat" : "pressure"} size="sm" />
                      <div style={{ display: "flex", gap: "6px", alignItems: "center", flexWrap: "wrap" }}>
                        <Button size="sm" variant="secondary" aria-label={`Lower ${t.name} pressure`} onClick={() => bumpPressure(t.id, -1, t.total)}>−</Button>
                        <Button size="sm" onClick={() => bumpPressure(t.id, +1, t.total)}>Advance</Button>
                        {full && <Tag variant="danger" dot size="sm">Track Filled</Tag>}
                        <Button size="sm" variant="danger" aria-label={`Delete ${t.name} track`} onClick={() => removeCustomTrack(t.id)}>Delete</Button>
                      </div>
                      {t.caption && <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: "11.5px", lineHeight: 1.5, color: full ? "#d8755f" : "var(--text-faint)" }}>{t.caption}</p>}
                    </div>
                  );
                })}
              </>
            ) : (
              <p style={mono({ fontSize: "11px", color: "var(--text-faint)", margin: 0 })}>No active Pressure Tracks at this location.</p>
            )}
            <AddTrackForm locationId={selected} onAdd={addCustomTrack} />
            {hiddenSeeded.length > 0 && (
              <div style={{ display: "flex", flexDirection: "column", gap: "6px", paddingTop: "4px", borderTop: "1px solid var(--ink-800)" }}>
                <span style={mono({ fontSize: "9px", letterSpacing: "0.18em", textTransform: "uppercase", color: "var(--text-muted)" })}>Deleted Tracks</span>
                {hiddenSeeded.map((t) => (
                  <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
                    <span style={mono({ fontSize: "11px", color: "var(--text-faint)" })}>{t.name}</span>
                    <Button size="sm" variant="secondary" aria-label={`Restore ${t.name} track`} onClick={() => restoreTrack(t.id)}>Restore</Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      })()}

      {routes.length > 0 && (
        <>
          <Divider label="Routes" />
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {routes.map((r) => <Tag key={r.id} variant={r.id === "spine" ? "rust" : "engine"} size="sm">{r.label}</Tag>)}
          </div>
        </>
      )}

      <Divider label="Regional Doctrine" />
      <MoralityEditor profile={morality[selected]} onChange={(p) => setMorality(selected, p)} />

      <Divider label="Notes" />
      <NotesEditor key={selected} entityId={selected} />
    </div>
  );
}

/** Synced free-text notes for a map entity (a location or an area of intrigue).
 * Debounced write-through so the campaign isn't synced on every keystroke. */
function NotesEditor({ entityId }: { entityId: string }) {
  const note = useRegionStore((s) => s.notes[entityId] ?? "");
  const setNote = useRegionStore((s) => s.setNote);
  const [draft, setDraft] = React.useState(note);
  const editing = React.useRef(false);

  // Adopt remote/hydrated changes only while we're not actively editing.
  React.useEffect(() => { if (!editing.current) setDraft(note); }, [note]);

  // Debounce the write-through so typing doesn't spam the sync layer.
  React.useEffect(() => {
    if (draft === note) return;
    const id = setTimeout(() => setNote(entityId, draft), 500);
    return () => clearTimeout(id);
  }, [draft, note, entityId, setNote]);

  return (
    <textarea
      value={draft}
      rows={5}
      aria-label="Notes"
      placeholder="Track what happens here, events, deals, deaths, leads…"
      onFocus={() => { editing.current = true; }}
      onBlur={() => { editing.current = false; setNote(entityId, draft); }}
      onChange={(e) => setDraft(e.target.value)}
      style={{ width: "100%", resize: "vertical", boxSizing: "border-box", background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-100)", fontFamily: "var(--font-body)", fontSize: "12.5px", lineHeight: 1.5, padding: "8px 10px" }}
    />
  );
}

/** Information-only dossier for an area of intrigue (no Heat or Pressure). */
export function IntriguePanel() {
  const selectedIntrigue = useRegionStore((s) => s.selectedIntrigue);
  if (!selectedIntrigue || !INTRIGUE_BY_ID[selectedIntrigue]) return null;
  const area = INTRIGUE_BY_ID[selectedIntrigue];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <span style={mono({ fontSize: "10px", letterSpacing: "0.2em", color: "var(--rust-400)" })}>AREA OF INTRIGUE</span>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.01em", lineHeight: 0.95, fontSize: "30px", color: "var(--bone-50)" }}>{area.name}</h2>
      </div>
      <p style={{ margin: 0, fontFamily: "var(--font-body)", fontSize: "13.5px", lineHeight: 1.6, color: "var(--text-body)" }}>{area.info}</p>
      <Divider label="Notes" />
      <NotesEditor key={area.id} entityId={area.id} />
    </div>
  );
}

/** Per-region moral profile: assign one Dominant / Tolerated / Rejected orientation. */
function MoralityEditor({ profile, onChange }: { profile?: MoralProfile; onChange: (p: MoralProfile) => void }) {
  const cur: MoralProfile = profile ?? { dominant: "Pragmatic", tolerated: "Pacifist", rejected: "Apex" };
  const rows: { key: keyof MoralProfile; label: string; tone: string }[] = [
    { key: "dominant", label: "Dominant", tone: "var(--status-ok)" },
    { key: "tolerated", label: "Tolerated", tone: "var(--text-muted)" },
    { key: "rejected", label: "Rejected", tone: "var(--heat-400)" },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
      {rows.map((r) => (
        <label key={r.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px" }}>
          <span style={mono({ fontSize: "10px", letterSpacing: "0.16em", textTransform: "uppercase", color: r.tone })}>{r.label}</span>
          <select value={cur[r.key]} onChange={(e) => onChange({ ...cur, [r.key]: e.target.value as Orientation })}
            style={{ background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-100)", fontFamily: "var(--font-mono)", fontSize: "11px", padding: "4px 6px" }}>
            {ORIENTATIONS.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </label>
      ))}
      <p style={mono({ fontSize: "10px", color: "var(--text-faint)", margin: 0 })}>
        Dominant: −1 Heat / −1 pressure. Rejected: +1 (+2 Heat at Hot or higher).
      </p>
    </div>
  );
}

/** Region ledger with derived regional Heat; click a region to open its file. */
export function RegionLedger() {
  const { regional, selectRegion, selectedRegion } = useRegionStore();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
      {REGION_BANDS.map((r) => {
        const rh = regionHeatFor(r.id, regional);
        const st = heatState(rh);
        const count = LOCATIONS.filter((l) => l.region === r.id).length;
        const active = selectedRegion === r.id;
        return (
          <button key={r.id} onClick={() => selectRegion(r.id)} style={{ all: "unset", cursor: "pointer", display: "grid", gridTemplateColumns: "1fr auto", gap: "4px 10px", alignItems: "center", padding: "9px 8px", borderBottom: "1px solid var(--ink-700)", background: active ? "var(--ink-800)" : "transparent" }}>
            <span style={{ fontFamily: "var(--font-display)", fontSize: "14px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: "var(--bone-100)", lineHeight: 1 }}>{r.name}</span>
            <span style={mono({ fontSize: "11px", letterSpacing: "0.1em", color: st.colorVar, textAlign: "right" })}>{rh} · {st.name.toUpperCase()}</span>
            <div style={{ gridColumn: "1 / -1", display: "flex", gap: "8px", alignItems: "center" }}>
              <div style={{ flex: 1 }}><MiniHeatBar value={rh} /></div>
              <span style={mono({ fontSize: "9px", letterSpacing: "0.12em", color: "var(--text-faint)" })}>{count} NODES</span>
            </div>
          </button>
        );
      })}
    </div>
  );
}

/** Region dossier: derived Heat, cumulative Pressure, and a roster of its nodes. */
export function RegionPanel() {
  const { selectedRegion, heat, regional, bumpRegional, pressure, customTracks, hiddenTracks, select } = useRegionStore();
  const customLocations = useCustomLocations((s) => s.locations);

  if (!selectedRegion) return null;
  const region = REGIONS_BY_ID[selectedRegion];
  const locs = LOCATIONS.filter((l) => l.region === selectedRegion);
  const rh = regionHeatFor(selectedRegion, regional);
  const rp = regionPressureFor(selectedRegion, pressure, customTracks, hiddenTracks, customLocations);
  const full = rp >= PRESSURE_REGION_CAP;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <span style={mono({ fontSize: "10px", letterSpacing: "0.2em", color: "var(--rust-400)" })}>REGION</span>
        <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.01em", lineHeight: 0.95, fontSize: "30px", color: "var(--bone-50)" }}>{region.name}</h2>
        <span style={mono({ fontSize: "11px", letterSpacing: "0.16em", textTransform: "uppercase", color: "var(--text-muted)" })}>{locs.length} Nodes</span>
      </div>

      <Divider />
      <HeatGauge value={rh} region={region.name} />
      {/* Only Regional Action + Regional Pattern set the band (Chapter 7). */}
      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
        {([
          { axis: "action" as const, label: "Action", color: "var(--signal-amber)", note: "" },
          { axis: "pattern" as const, label: "Pattern", color: "var(--heat-400)", note: "NEVER COOLS" },
        ]).map(({ axis, label, color, note }) => (
          <div key={axis} style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <span style={mono({ fontSize: "10px", letterSpacing: "0.16em", color: "var(--text-muted)", textTransform: "uppercase", minWidth: 56 })}>{label}</span>
            <Button size="sm" variant="secondary" aria-label={`Lower Regional ${label} Heat`} onClick={() => bumpRegional(selectedRegion, axis, -1)}>−1</Button>
            <span style={mono({ fontSize: "13px", color, minWidth: 18, textAlign: "center" })}>{regional[selectedRegion]?.[axis] ?? 0}</span>
            <Button size="sm" variant="danger" aria-label={`Raise Regional ${label} Heat`} onClick={() => reportCrossing(bumpRegional(selectedRegion, axis, +1))}>+1</Button>
            {note && <span style={mono({ fontSize: "9px", color: "var(--text-faint)" })}>{note}</span>}
          </div>
        ))}
      </div>
      <p style={mono({ fontSize: "10px", color: "var(--text-faint)", margin: 0 })}>
        Regional Action + Pattern sets the band. Local Heat reaches here only by propagation, and Pattern never cools naturally.
      </p>

      <Divider label="Cumulative Pressure" />
      <PressureTrack label="Regional Pressure" filled={rp} total={PRESSURE_REGION_CAP} variant={full ? "heat" : "pressure"} size="sm" />
      <p style={mono({ fontSize: "10px", color: "var(--text-faint)", margin: 0 })}>
        Derived from the fill of every Pressure Track across the region&apos;s nodes.
      </p>

      <Divider label="Nodes" />
      <div style={{ display: "flex", flexDirection: "column", gap: "2px" }}>
        {locs.map((l) => {
          const lv = locationHeat(heat, l.id);
          const st = heatState(lv);
          return (
            <button key={l.id} onClick={() => select(l.id)} style={{ all: "unset", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px", padding: "8px", borderBottom: "1px solid var(--ink-800)" }}>
              <span style={{ fontFamily: "var(--font-display)", fontSize: "13px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em", color: "var(--bone-100)" }}>{l.name}</span>
              <span style={mono({ fontSize: "11px", letterSpacing: "0.1em", color: st.colorVar })}>{lv} · {st.name.toUpperCase()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Consensus telemetry readout for the selected region. */
export function Telemetry() {
  const { selected, heat, regional } = useRegionStore();
  const sel = selected ? LOCATIONS_BY_ID[selected] : null;
  const region = sel ? REGIONS_BY_ID[sel.region] : null;
  const rh = sel ? regionHeatFor(sel.region, regional) : 0;
  const rst = heatState(rh);
  const hotspots = LOCATIONS.filter((l) => locationHeat(heat, l.id) >= 10).length;
  const peak = LOCATIONS.reduce((a, b) => (locationHeat(heat, b.id) > locationHeat(heat, a.id) ? b : a));
  const peakV = locationHeat(heat, peak.id);
  const row = (txt: string, color?: string) => <div style={mono({ fontSize: "11px", letterSpacing: "0.08em", color: color || "var(--signal-amber)", lineHeight: 1.7 })}>{txt}</div>;
  return (
    <div>
      {row(`CONSENSUS// THE DRY, ${REGION_BANDS.length} REGIONS MONITORED · CAP ${HEAT_CAP}`)}
      {sel && region && row(`REGION: ${region.name.toUpperCase()}, HEAT ${rh} [${rst.name.toUpperCase()}]`, rst.colorVar)}
      {row(`HOTSPOTS: ${hotspots} ≥ HOT · PEAK: ${peak.name.toUpperCase()} ${peakV}`, "var(--text-muted)")}
    </div>
  );
}
