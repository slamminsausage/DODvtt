import React from "react";
import { Panel, Button, Divider, Tag } from "@/ui";
import { useCharacters } from "@/lib/characters/hooks";
import { newId } from "@/lib/characters/schema";
import { useActiveCampaign } from "@/lib/campaigns/hooks";
import { uploadBattlemapImage } from "@/lib/realtime/battlemapImage";
import {
  useBattlemapStore,
  snapToCell,
  MIN_GRID,
  MAX_GRID,
  type BattleToken,
} from "@/lib/stores/battlemapStore";

const TOKEN_COLORS = ["var(--rust-500)", "var(--signal-amber)", "var(--char-int)", "var(--char-tec)", "var(--char-wil)"];

/**
 * Only render a map image if it is a plain http(s) URL. The value is synced
 * from other clients, so this guards against a malicious/garbage `image_url`
 * being dropped into a CSS `url(...)` (e.g. `javascript:`/`data:` schemes).
 */
function safeImageUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url, window.location.origin);
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}

interface Point { x: number; y: number }

/**
 * Battlemap, a tactical grid surface. Upload a map image, set the grid size,
 * and drag tokens that snap to cell centers; a measurement tool reads distance
 * in cells / feet. Local to this browser (persisted), no fog or advanced
 * features by design.
 */
export function Battlemap() {
  const { data: characters = [] } = useCharacters();
  const { image, imageW, imageH, gridSize, showGrid, tokens } = useBattlemapStore();
  const { setImage, setGridSize, toggleGrid, addToken, moveToken, commitTokens, removeToken, clearTokens, reset } = useBattlemapStore();
  const { campaignId } = useActiveCampaign();

  const stageRef = React.useRef<HTMLDivElement>(null);
  const [dragId, setDragId] = React.useState<string | null>(null);
  const [measuring, setMeasuring] = React.useState(false);
  const [measure, setMeasure] = React.useState<{ from: Point; to: Point } | null>(null);
  const [label, setLabel] = React.useState("");
  const [uploading, setUploading] = React.useState(false);
  const [uploadError, setUploadError] = React.useState<string | null>(null);

  // Pointer position in the stage's own pixel coordinate space.
  const toStage = (e: React.PointerEvent): Point => {
    const rect = stageRef.current!.getBoundingClientRect();
    const x = Math.max(0, Math.min(imageW, e.clientX - rect.left));
    const y = Math.max(0, Math.min(imageH, e.clientY - rect.top));
    return { x, y };
  };

  // Measure an image's natural dimensions from any source URL.
  const measureImage = (url: string) =>
    new Promise<{ w: number; h: number }>((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
      img.onerror = () => resolve({ w: imageW, h: imageH });
      img.src = url;
    });

  const onUpload = async (file: File) => {
    setUploadError(null);
    // Local Mode: keep the map as a data URL in this browser only.
    if (!campaignId) {
      const reader = new FileReader();
      reader.onload = async () => {
        const url = reader.result as string;
        const { w, h } = await measureImage(url);
        setImage(url, w, h);
      };
      reader.readAsDataURL(file);
      return;
    }
    // Shared: upload to Storage so every player loads the same image.
    setUploading(true);
    try {
      const url = await uploadBattlemapImage(campaignId, file, image);
      const { w, h } = await measureImage(url);
      setImage(url, w, h);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const placeToken = (t: Omit<BattleToken, "x" | "y">) =>
    addToken({ ...t, x: snapToCell(imageW / 2, gridSize), y: snapToCell(imageH / 2, gridSize) });

  // ---- measurement readout ----
  const measureCells = measure
    ? Math.hypot(measure.to.x - measure.from.x, measure.to.y - measure.from.y) / gridSize
    : 0;

  return (
    <div className="dod-responsive-grid" style={{ display: "grid", gridTemplateColumns: "300px 1fr", gap: "var(--space-5)", alignItems: "start" }}>
      {/* ---- controls ---- */}
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-5)" }}>
        <Panel tone="dark" title="Battlemap" label="Tactical grid">
          <div style={{ marginBottom: "var(--space-3)" }}>
            {campaignId ? (
              <Tag variant="engine" dot size="sm">Shared map</Tag>
            ) : (
              <Tag variant="warn" size="sm">Solo · local</Tag>
            )}
          </div>
          <label style={{ display: "block", marginBottom: "var(--space-3)" }}>
            <span className="dod-label" style={{ display: "block", marginBottom: "var(--space-2)" }}>Map image</span>
            <input
              type="file"
              accept="image/*"
              disabled={uploading}
              onChange={(e) => { const f = e.target.files?.[0]; if (f) void onUpload(f); e.target.value = ""; }}
              style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--bone-300)", width: "100%" }}
            />
            {uploading && <span style={{ display: "block", marginTop: "var(--space-2)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)" }}>Uploading map…</span>}
            {uploadError && <span style={{ display: "block", marginTop: "var(--space-2)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--heat-400)" }}>{uploadError}</span>}
          </label>

          <div style={{ marginBottom: "var(--space-3)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="dod-label">Grid size</span>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--signal-amber)" }}>{gridSize}px</span>
            </div>
            <input
              type="range"
              min={MIN_GRID}
              max={MAX_GRID}
              value={gridSize}
              aria-label="Grid cell size in pixels"
              onChange={(e) => setGridSize(Number(e.target.value))}
              style={{ width: "100%", accentColor: "var(--rust-500)" }}
            />
          </div>

          <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
            <Button size="sm" variant={showGrid ? "primary" : "secondary"} onClick={toggleGrid}>{showGrid ? "Grid On" : "Grid Off"}</Button>
            <Button size="sm" variant={measuring ? "engine" : "secondary"} onClick={() => { setMeasuring((m) => !m); setMeasure(null); }}>Measure</Button>
          </div>
          {measuring && (
            <p style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", marginTop: "var(--space-2)" }}>
              Drag across the map to measure. {measure ? `${measureCells.toFixed(1)} cells · ${Math.round(measureCells * 5)} ft` : ""}
            </p>
          )}
        </Panel>

        <Panel tone="dark" title="Tokens" label="Drag · snap to grid">
          <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-3)" }}>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="Marker label"
              aria-label="Battle token label"
              style={{ flex: 1, background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)" }}
            />
            <Button size="sm" disabled={!label.trim()} onClick={() => { placeToken({ id: newId(), label: label.trim(), color: "var(--rust-500)" }); setLabel(""); }}>Add</Button>
          </div>
          {characters.length > 0 && (
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-3)" }}>
              {characters.map((c, i) => (
                <Button key={c.id} size="sm" variant="secondary" onClick={() => placeToken({ id: newId(), label: c.name.split(" ")[0], color: TOKEN_COLORS[i % TOKEN_COLORS.length] })}>
                  + {c.name.split(" ")[0]}
                </Button>
              ))}
            </div>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>
            {Object.values(tokens).map((t) => (
              <div key={t.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "4px 0", borderBottom: "1px solid var(--ink-800)" }}>
                <span style={{ display: "flex", alignItems: "center", gap: "var(--space-2)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>
                  <span style={{ width: 10, height: 10, borderRadius: "50%", background: t.color }} /> {t.label}
                </span>
                <Button size="sm" variant="ghost" aria-label={`Remove token ${t.label}`} onClick={() => removeToken(t.id)}>✕</Button>
              </div>
            ))}
            {Object.keys(tokens).length === 0 && (
              <span style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>No tokens placed.</span>
            )}
          </div>
          <Divider />
          <div style={{ display: "flex", gap: "var(--space-2)" }}>
            <Button size="sm" variant="ghost" onClick={clearTokens}>Clear Tokens</Button>
            <Button size="sm" variant="ghost" onClick={reset}>Reset Map</Button>
          </div>
        </Panel>
      </div>

      {/* ---- map stage ---- */}
      <Panel tone="void" bodyStyle={{ padding: "var(--space-3)" }}>
        <div style={{ overflow: "auto", maxHeight: "76vh", border: "1px solid var(--ink-700)", background: "var(--ink-void)" }}>
          <div
            ref={stageRef}
            style={{
              position: "relative",
              width: imageW,
              height: imageH,
              backgroundImage: safeImageUrl(image) ? `url("${safeImageUrl(image)}")` : undefined,
              backgroundSize: "100% 100%",
              backgroundColor: image ? undefined : "var(--ink-900)",
              cursor: measuring ? "crosshair" : "default",
              touchAction: "none",
            }}
            onPointerDown={(e) => {
              if (!measuring) return;
              const p = toStage(e);
              setMeasure({ from: p, to: p });
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => {
              if (!measuring || !measure) return;
              setMeasure((m) => (m ? { ...m, to: toStage(e) } : m));
            }}
            onPointerUp={(e) => {
              if (measuring) (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
            }}
          >
            {/* grid overlay */}
            {showGrid && (
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  pointerEvents: "none",
                  backgroundImage:
                    "linear-gradient(to right, rgba(244,239,236,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(244,239,236,0.18) 1px, transparent 1px)",
                  backgroundSize: `${gridSize}px ${gridSize}px`,
                }}
              />
            )}

            {/* measurement line */}
            {measure && (
              <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
                <line x1={measure.from.x} y1={measure.from.y} x2={measure.to.x} y2={measure.to.y} stroke="var(--signal-amber)" strokeWidth={2} strokeDasharray="6 4" />
                <circle cx={measure.from.x} cy={measure.from.y} r={4} fill="var(--signal-amber)" />
                <circle cx={measure.to.x} cy={measure.to.y} r={4} fill="var(--signal-amber)" />
                <text x={(measure.from.x + measure.to.x) / 2} y={(measure.from.y + measure.to.y) / 2 - 8} textAnchor="middle"
                  style={{ fontFamily: "var(--font-mono)", fontSize: 13, fontWeight: 700, paintOrder: "stroke", stroke: "#0a0908", strokeWidth: 4, strokeLinejoin: "round", fill: "#f4efe4" }}>
                  {measureCells.toFixed(1)} cells · {Math.round(measureCells * 5)} ft
                </text>
              </svg>
            )}

            {/* tokens */}
            {Object.values(tokens).map((t) => {
              const size = Math.max(16, gridSize * 0.8);
              return (
                <div
                  key={t.id}
                  role="button"
                  aria-label={`Token ${t.label}`}
                  style={{
                    position: "absolute",
                    left: t.x,
                    top: t.y,
                    width: size,
                    height: size,
                    transform: "translate(-50%, -50%)",
                    borderRadius: "50%",
                    background: t.color,
                    border: "2px solid #0a0908",
                    boxShadow: "0 0 0 1px rgba(244,239,236,0.6)",
                    cursor: dragId === t.id ? "grabbing" : "grab",
                    display: "grid",
                    placeItems: "center",
                    touchAction: "none",
                    zIndex: dragId === t.id ? 3 : 2,
                  }}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
                    setDragId(t.id);
                  }}
                  onPointerMove={(e) => {
                    if (dragId !== t.id) return;
                    const p = toStage(e);
                    moveToken(t.id, p.x, p.y);
                  }}
                  onPointerUp={(e) => {
                    (e.currentTarget as HTMLDivElement).releasePointerCapture(e.pointerId);
                    if (dragId === t.id) {
                      const p = toStage(e);
                      moveToken(t.id, snapToCell(p.x, gridSize), snapToCell(p.y, gridSize));
                      commitTokens(); // write-through the final position once, on drop
                    }
                    setDragId(null);
                  }}
                >
                  <span style={{ position: "absolute", top: -18, fontFamily: "var(--font-mono)", fontSize: 11, fontWeight: 700, whiteSpace: "nowrap", color: "#f4efe4", textShadow: "0 0 3px #0a0908, 0 0 3px #0a0908" }}>{t.label}</span>
                </div>
              );
            })}
          </div>
        </div>
        {!image && (
          <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)", marginTop: "var(--space-3)" }}>
            Upload a map image to begin, or drop tokens straight onto the blank grid.
          </p>
        )}
      </Panel>
    </div>
  );
}
