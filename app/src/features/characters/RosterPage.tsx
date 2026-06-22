import React from "react";
import { useNavigate } from "react-router-dom";
import { Panel, Button, Tag, Stamp, Divider, StatBlock } from "@/ui";
import { useCharacters, useSaveCharacter, useDeleteCharacter } from "@/lib/characters/hooks";
import { toast } from "@/lib/stores/toastStore";
import { PREGENS } from "@/content/data";
import { CHAR_ABBRS } from "@/game/characteristics";
import { hitsCapacity } from "@/game/pointbuy";
import { newId, type Character } from "@/lib/characters/schema";

/** Roster, saved Gunslingers plus the six pregens as ready-to-play templates. */
export function RosterPage() {
  const navigate = useNavigate();
  const { data: characters = [], isLoading } = useCharacters();
  const save = useSaveCharacter();
  const del = useDeleteCharacter();
  const [confirmDeleteId, setConfirmDeleteId] = React.useState<string | null>(null);

  async function playPregen(p: Character) {
    try {
      const copy: Character = { ...p, id: newId(), name: `${p.name}` };
      const saved = await save.mutateAsync(copy);
      navigate(`/characters/${saved.id}`);
    } catch (err) {
      toast.error(`Failed to copy pregen: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  }

  async function duplicate(c: Character) {
    try {
      const copy: Character = { ...c, id: newId(), name: `${c.name} (copy)`, updatedAt: undefined };
      const saved = await save.mutateAsync(copy);
      navigate(`/characters/${saved.id}/edit`);
    } catch (err) {
      toast.error(`Duplicate failed: ${err instanceof Error ? err.message : "unknown error"}`);
    }
  }

  function requestDelete(id: string) {
    setConfirmDeleteId(id);
  }

  function confirmDelete() {
    if (!confirmDeleteId) return;
    del.mutate(confirmDeleteId, {
      onSuccess: () => toast.ok("Gunslinger removed."),
      onError: (err) => toast.error(`Delete failed: ${err instanceof Error ? err.message : "unknown error"}`),
    });
    setConfirmDeleteId(null);
  }

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      {/* Delete confirmation dialog */}
      {confirmDeleteId && (
        <div role="dialog" aria-modal="true" aria-label="Confirm delete"
          style={{ position: "fixed", inset: 0, zIndex: 8000, display: "grid", placeItems: "center", background: "rgba(0,0,0,0.7)", padding: "var(--space-7)" }}
        >
          <Panel tone="dark" label="Confirm">
            <p style={{ fontFamily: "var(--font-body)", color: "var(--text-body)", marginBottom: "var(--space-5)" }}>
              Remove this Gunslinger permanently? This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: "var(--space-3)" }}>
              <Button variant="danger" onClick={confirmDelete}>Delete</Button>
              <Button variant="ghost" onClick={() => setConfirmDeleteId(null)}>Cancel</Button>
            </div>
          </Panel>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: "var(--space-6)", flexWrap: "wrap", gap: "var(--space-4)" }}>
        <div>
          <Stamp color="rust" size="sm">Roster</Stamp>
          <h1 style={{ fontSize: "var(--fs-display-m)", marginTop: "var(--space-3)" }}>Your Gunslingers</h1>
        </div>
        <Button size="lg" onClick={() => navigate("/characters/new")}>+ New Gunslinger</Button>
      </div>

      {isLoading ? (
        <span className="dod-label">Loading roster…</span>
      ) : characters.length === 0 ? (
        <Panel tone="sunken" label="Empty">
          <p style={{ fontFamily: "var(--font-body)", color: "var(--text-body)" }}>
            No saved Gunslingers yet. Build one from scratch, or take a pregen below into the field.
          </p>
        </Panel>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "var(--space-5)" }}>
          {characters.map((c) => (
            <Panel key={c.id} tone="dark" accent title={c.name || "Unnamed"} label={c.role ?? ""}>
              <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-4)", flexWrap: "wrap" }}>
                {c.role && <Tag role={c.role as never} size="sm">{c.role}</Tag>}
                {c.lineageId && <Tag variant="neutral" size="sm">{c.lineageId}</Tag>}
                <Tag variant="ok" size="sm">Grit {hitsCapacity(c.characteristics)}</Tag>
              </div>
              <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-5)" }}>
                {CHAR_ABBRS.map((a) => (
                  <StatBlock key={a} abbr={a} value={c.characteristics[a]} size="sm" />
                ))}
              </div>
              <div style={{ display: "flex", gap: "var(--space-3)" }}>
                <Button size="sm" onClick={() => navigate(`/characters/${c.id}`)}>Open Sheet</Button>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/characters/${c.id}/edit`)}>Edit</Button>
                <Button size="sm" variant="ghost" onClick={() => duplicate(c)}>Duplicate</Button>
                <Button size="sm" variant="ghost" onClick={() => requestDelete(c.id)}>Delete</Button>
              </div>
            </Panel>
          ))}
        </div>
      )}

      <Divider label="Pregenerated, The Quickstart Six" tone="accent" />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: "var(--space-5)" }}>
        {PREGENS.map((p) => (
          <Panel key={p.id} tone="sunken" title={p.name} label={p.role ?? ""}>
            <p style={{ fontFamily: "var(--font-body)", fontStyle: "italic", fontSize: "var(--fs-body-s)", color: "var(--bone-300)", marginBottom: "var(--space-4)", minHeight: "2.6em" }}>
              {p.tagline}
            </p>
            <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap", marginBottom: "var(--space-5)" }}>
              {CHAR_ABBRS.map((a) => (
                <StatBlock key={a} abbr={a} value={p.characteristics[a]} size="sm" />
              ))}
            </div>
            <div style={{ display: "flex", gap: "var(--space-3)" }}>
              <Button size="sm" onClick={() => playPregen(p)}>Take to Field</Button>
              <Button size="sm" variant="secondary" onClick={() => navigate("/characters/new", { state: { template: p } })}>Use as Template</Button>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
