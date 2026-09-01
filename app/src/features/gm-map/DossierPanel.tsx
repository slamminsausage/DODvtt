import React from "react";
import { Panel, Button, Tag, PressureTrack, ConfirmButton } from "@/ui";
import { toast } from "@/lib/stores/toastStore";
import { Field, TextArea, Selector, Divider, RowButton, RemoveRow, hint } from "./fields";
import { useDossierStore } from "@/lib/stores/dossierStore";
import { logEvent } from "@/lib/stores/eventLog";
import {
  parsePackJson, exportPack, danglingRefs, packSummary,
  type DossierContent,
} from "@/game/dossier";
import {
  worldKindSchema, siteKindSchema, documentKindSchema, accessSchema,
  researchStatusSchema, voiceLabels,
  type WorldProfile, type SiteProfile, type CampaignDocument, type Agenda,
  type ResearchProgram, type Clock,
} from "@/content/schema/dossier";

/**
 * The Dossier: the campaign's authored content. Worlds, the sites on them, the
 * files found at those sites, the agendas running underneath, and the research
 * programmes in play. Everything here can also arrive as a Campaign Pack (JSON)
 * through the Pack tab, which is how content written outside the app gets in.
 */
type Mode = "worlds" | "sites" | "documents" | "agendas" | "research" | "pack";

const MODES: { id: Mode; label: string }[] = [
  { id: "worlds", label: "Worlds" },
  { id: "sites", label: "Sites" },
  { id: "documents", label: "Files" },
  { id: "agendas", label: "Agendas" },
  { id: "research", label: "Research" },
  { id: "pack", label: "Pack" },
];

const ACCESS_TONE: Record<string, string> = {
  open: "ok", restricted: "warn", sealed: "rust", black: "dead",
};
const STATUS_TONE: Record<string, string> = {
  rumoured: "neutral", active: "engine", stalled: "warn", suppressed: "dead", recovered: "ok",
};

/** Clock sizes the "segs" button cycles through. */
const CLOCK_SIZES = [4, 6, 8, 10, 12];

const uid = (prefix: string) => `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
const options = (values: readonly string[]) =>
  values.map((v) => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));

const WORLD_KINDS = options(worldKindSchema.options);
const SITE_KINDS = options(siteKindSchema.options);
const DOC_KINDS = options(documentKindSchema.options);
const ACCESS_LEVELS = options(accessSchema.options);
const RESEARCH_STATUSES = options(researchStatusSchema.options);

export function DossierPanel() {
  const [mode, setMode] = React.useState<Mode>("worlds");
  const s = useDossierStore();
  const [sel, setSel] = React.useState<Record<Mode, string | null>>({
    worlds: null, sites: null, documents: null, agendas: null, research: null, pack: null,
  });
  const select = (m: Mode, id: string | null) => setSel((p) => ({ ...p, [m]: id }));

  const content: DossierContent = {
    worlds: s.worlds, sites: s.sites, documents: s.documents, agendas: s.agendas, research: s.research,
  };
  const worldName = (id: string | undefined) =>
    (id ? s.worlds.find((w) => w.id === id)?.name : undefined) ?? (id ? `? ${id}` : "unfiled");
  const worldOptions = [{ value: "", label: "(none)" }, ...s.worlds.map((w) => ({ value: w.id, label: w.name }))];
  const siteOptions = [{ value: "", label: "(none)" }, ...s.sites.map((x) => ({ value: x.id, label: x.name }))];

  const world = s.worlds.find((x) => x.id === sel.worlds) ?? null;
  const site = s.sites.find((x) => x.id === sel.sites) ?? null;
  const doc = s.documents.find((x) => x.id === sel.documents) ?? null;
  const agenda = s.agendas.find((x) => x.id === sel.agendas) ?? null;
  const program = s.research.find((x) => x.id === sel.research) ?? null;

  return (
    <div className="dod-responsive-grid" style={{ maxWidth: "var(--w-wide)", display: "grid", gridTemplateColumns: "300px 1fr", gap: "var(--space-6)", alignItems: "start" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
        <div style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          {MODES.map((m) => (
            <Button key={m.id} size="sm" variant={mode === m.id ? "primary" : "secondary"} onClick={() => setMode(m.id)}>{m.label}</Button>
          ))}
        </div>

        {mode === "worlds" && (
          <ListPanel title="Worlds" count={s.worlds.length} addLabel="World"
            onAdd={() => { const id = uid("world"); s.addWorld({ id, name: "New World", kind: "planet", summary: "", control: "", gm: "", notes: "" }); select("worlds", id); }}>
            {s.worlds.map((x) => (
              <RowButton key={x.id} active={x.id === sel.worlds} onClick={() => select("worlds", x.id)}
                title={x.name} sub={`${x.kind} · ${s.sites.filter((y) => y.worldId === x.id).length} sites`} />
            ))}
          </ListPanel>
        )}

        {mode === "sites" && (
          <ListPanel title="Sites" count={s.sites.length} addLabel="Site"
            onAdd={() => { const id = uid("site"); s.addSite({ id, name: "New Site", worldId: s.worlds[0]?.id ?? "", kind: "facility", summary: "", holder: "", gm: "", notes: "" }); select("sites", id); }}>
            {s.sites.map((x) => (
              <RowButton key={x.id} active={x.id === sel.sites} onClick={() => select("sites", x.id)}
                title={x.name} sub={`${x.kind} · ${worldName(x.worldId)}`} />
            ))}
          </ListPanel>
        )}

        {mode === "documents" && (
          <ListPanel title="Files" count={s.documents.length} addLabel="File"
            onAdd={() => { const id = uid("file"); s.addDocument({ id, title: "New File", kind: "terminal", access: "restricted", voice: "engine", author: "", filed: "", body: "", redactions: [], reveals: [], agendaIds: [] }); select("documents", id); }}>
            {s.documents.map((x) => (
              <RowButton key={x.id} active={x.id === sel.documents} onClick={() => select("documents", x.id)}
                title={x.title} sub={`${x.kind} · ${worldName(x.worldId)}`}
                tag={<Tag variant={ACCESS_TONE[x.access] as never} size="sm">{x.access}</Tag>} />
            ))}
          </ListPanel>
        )}

        {mode === "agendas" && (
          <ListPanel title="Agendas" count={s.agendas.length} addLabel="Agenda"
            onAdd={() => { const id = uid("agenda"); s.addAgenda({ id, title: "New Agenda", factionName: "", publicGoal: "", hiddenGoal: "", actors: "", obstacles: "", clock: { name: "Progress", total: 6, filled: 0, caption: "" }, tells: [], notes: "" }); select("agendas", id); }}>
            {s.agendas.map((x) => (
              <RowButton key={x.id} active={x.id === sel.agendas} onClick={() => select("agendas", x.id)}
                title={x.title} sub={`${x.factionName || "unattributed"} · ${x.clock.filled}/${x.clock.total}`} />
            ))}
          </ListPanel>
        )}

        {mode === "research" && (
          <ListPanel title="Research" count={s.research.length} addLabel="Programme"
            onAdd={() => { const id = uid("res"); s.addResearch({ id, name: "New Programme", subject: "", status: "active", sponsor: "", findings: "", risk: "", requirements: "", unlocks: "", clock: { name: "Progress", total: 6, filled: 0, caption: "" }, notes: "" }); select("research", id); }}>
            {s.research.map((x) => (
              <RowButton key={x.id} active={x.id === sel.research} onClick={() => select("research", x.id)}
                title={x.name} sub={`${x.subject || "unclassified"} · ${x.clock.filled}/${x.clock.total}`}
                tag={<Tag variant={STATUS_TONE[x.status] as never} size="sm">{x.status}</Tag>} />
            ))}
          </ListPanel>
        )}

        {mode === "pack" && (
          <Panel tone="dark" title="Campaign Pack" label="JSON">
            <p style={{ ...hint, margin: 0 }}>
              A pack is one JSON file carrying worlds, sites, files, agendas, and research.
              Ids are the merge key: importing a pack twice updates records, it does not duplicate them.
              The format is specified in CONTENT_AUTHORING.md.
            </p>
          </Panel>
        )}
      </div>

      {mode === "worlds" ? (
        world ? <WorldEditor key={world.id} profile={world} onChange={(p) => s.updateWorld(world.id, p)} onRemove={() => { s.removeWorld(world.id); select("worlds", null); }} />
          : <EmptyState label="Select or add a world. Everything else hangs off one." />
      ) : mode === "sites" ? (
        site ? <SiteEditor key={site.id} profile={site} worldOptions={worldOptions} onChange={(p) => s.updateSite(site.id, p)} onRemove={() => { s.removeSite(site.id); select("sites", null); }} />
          : <EmptyState label="Select or add a site." />
      ) : mode === "documents" ? (
        doc ? <DocumentEditor key={doc.id} profile={doc} worldOptions={worldOptions} siteOptions={siteOptions} onChange={(p) => s.updateDocument(doc.id, p)} onRemove={() => { s.removeDocument(doc.id); select("documents", null); }} />
          : <EmptyState label="Select or add a file. Terminal logs, dossiers, transmissions." />
      ) : mode === "agendas" ? (
        agenda ? <AgendaEditor key={agenda.id} profile={agenda} worldOptions={worldOptions} onChange={(p) => s.updateAgenda(agenda.id, p)} onRemove={() => { s.removeAgenda(agenda.id); select("agendas", null); }} />
          : <EmptyState label="Select or add an agenda. What a faction is really doing." />
      ) : mode === "research" ? (
        program ? <ResearchEditor key={program.id} profile={program} worldOptions={worldOptions} siteOptions={siteOptions} onChange={(p) => s.updateResearch(program.id, p)} onRemove={() => { s.removeResearch(program.id); select("research", null); }} />
          : <EmptyState label="Select or add a research programme." />
      ) : (
        <PackConsole content={content} />
      )}
    </div>
  );
}

function ListPanel({ title, count, addLabel, onAdd, children }: { title: string; count: number; addLabel: string; onAdd: () => void; children: React.ReactNode }) {
  return (
    <Panel tone="dark" title={title} label={`${count} held`}>
      <div style={{ display: "flex", flexDirection: "column", gap: "var(--space-1)" }}>{children}</div>
      <Button size="sm" variant="secondary" style={{ width: "100%", marginTop: "var(--space-3)" }} onClick={onAdd}>+ New {addLabel}</Button>
    </Panel>
  );
}

function EmptyState({ label }: { label: string }) {
  return (
    <Panel tone="dark" title="Record" label="Editor">
      <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>{label}</p>
    </Panel>
  );
}

function WorldEditor({ profile, onChange, onRemove }: { profile: WorldProfile; onChange: (p: Partial<WorldProfile>) => void; onRemove: () => void }) {
  return (
    <Panel tone="dark" title={profile.name || "World"} label={profile.kind}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <Field label="Name" value={profile.name} onChange={(v) => onChange({ name: v })} />
        <Selector label="Kind" value={profile.kind} onChange={(v) => onChange({ kind: v as WorldProfile["kind"] })} options={WORLD_KINDS} />
      </div>
      <p style={hint}>Id: {profile.id}</p>

      <Divider label="What a Posse would be told" />
      <TextArea label="Summary" value={profile.summary} onChange={(v) => onChange({ summary: v })} rows={3} />
      <Field label="Who actually runs it" value={profile.control} onChange={(v) => onChange({ control: v })} />

      <Divider label="GM only" />
      <TextArea label="What is really going on" value={profile.gm} onChange={(v) => onChange({ gm: v })} rows={3} />
      <TextArea label="Notes" value={profile.notes} onChange={(v) => onChange({ notes: v })} rows={2} />

      <RemoveRow label="world" onRemove={onRemove} />
    </Panel>
  );
}

type Opts = { value: string; label: string }[];

function SiteEditor({ profile, worldOptions, onChange, onRemove }: { profile: SiteProfile; worldOptions: Opts; onChange: (p: Partial<SiteProfile>) => void; onRemove: () => void }) {
  return (
    <Panel tone="dark" title={profile.name || "Site"} label={profile.kind}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <Field label="Name" value={profile.name} onChange={(v) => onChange({ name: v })} />
        <Selector label="World" value={profile.worldId} onChange={(v) => onChange({ worldId: v })} options={worldOptions} />
        <Selector label="Kind" value={profile.kind} onChange={(v) => onChange({ kind: v as SiteProfile["kind"] })} options={SITE_KINDS} />
        <Field label="Held by" value={profile.holder} onChange={(v) => onChange({ holder: v })} />
      </div>
      <p style={hint}>Id: {profile.id}</p>

      <TextArea label="Summary" value={profile.summary} onChange={(v) => onChange({ summary: v })} rows={3} />

      <Divider label="GM only" />
      <TextArea label="What is really here" value={profile.gm} onChange={(v) => onChange({ gm: v })} rows={3} />
      <TextArea label="Notes" value={profile.notes} onChange={(v) => onChange({ notes: v })} rows={2} />

      <RemoveRow label="site" onRemove={onRemove} />
    </Panel>
  );
}

function DocumentEditor({ profile, worldOptions, siteOptions, onChange, onRemove }: { profile: CampaignDocument; worldOptions: Opts; siteOptions: Opts; onChange: (p: Partial<CampaignDocument>) => void; onRemove: () => void }) {
  return (
    <Panel tone="dark" title={profile.title || "File"}
      label={<Tag variant={ACCESS_TONE[profile.access] as never} size="sm">{profile.access}</Tag>}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <Field label="Title" value={profile.title} onChange={(v) => onChange({ title: v })} />
        <Selector label="Kind" value={profile.kind} onChange={(v) => onChange({ kind: v as CampaignDocument["kind"] })} options={DOC_KINDS} />
        <Selector label="World" value={profile.worldId ?? ""} onChange={(v) => onChange({ worldId: v || undefined })} options={worldOptions} />
        <Selector label="Site" value={profile.siteId ?? ""} onChange={(v) => onChange({ siteId: v || undefined })} options={siteOptions} />
        <Selector label="Access" value={profile.access} onChange={(v) => onChange({ access: v as CampaignDocument["access"] })} options={ACCESS_LEVELS} />
        <Selector label="Voice" value={profile.voice} onChange={(v) => onChange({ voice: v as CampaignDocument["voice"] })}
          options={Object.entries(voiceLabels).map(([value, label]) => ({ value, label }))} />
        <Field label="Filed by" value={profile.author} onChange={(v) => onChange({ author: v })} />
        <Field label="Filed on" value={profile.filed} onChange={(v) => onChange({ filed: v })} />
      </div>

      <Divider label="The file itself" />
      <TextArea label="Body (read this out)" value={profile.body} onChange={(v) => onChange({ body: v })} rows={12} mono />

      <Divider label="GM only" />
      <ListField label="Redactions (what it will not give up yet)" values={profile.redactions} onChange={(redactions) => onChange({ redactions })} />
      <ListField label="Reveals (what the table learns)" values={profile.reveals} onChange={(reveals) => onChange({ reveals })} />

      <RemoveRow label="file" onRemove={onRemove} />
    </Panel>
  );
}

function AgendaEditor({ profile, worldOptions, onChange, onRemove }: { profile: Agenda; worldOptions: Opts; onChange: (p: Partial<Agenda>) => void; onRemove: () => void }) {
  return (
    <Panel tone="dark" title={profile.title || "Agenda"} label={profile.factionName || "unattributed"}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <Field label="Title" value={profile.title} onChange={(v) => onChange({ title: v })} />
        <Field label="Faction" value={profile.factionName} onChange={(v) => onChange({ factionName: v })} />
        <Selector label="World" value={profile.worldId ?? ""} onChange={(v) => onChange({ worldId: v || undefined })} options={worldOptions} />
        <div />
      </div>

      <Divider label="Stated position vs. real one" />
      <TextArea label="Public goal" value={profile.publicGoal} onChange={(v) => onChange({ publicGoal: v })} rows={2} />
      <TextArea label="Hidden goal (GM only)" value={profile.hiddenGoal} onChange={(v) => onChange({ hiddenGoal: v })} rows={3} />
      <TextArea label="Actors" value={profile.actors} onChange={(v) => onChange({ actors: v })} rows={2} />
      <TextArea label="Obstacles" value={profile.obstacles} onChange={(v) => onChange({ obstacles: v })} rows={2} />

      <ClockEditor clock={profile.clock} onChange={(clock) => onChange({ clock })} variant="pressure" />
      <ListField label="Tells (what the table notices as it fills)" values={profile.tells} onChange={(tells) => onChange({ tells })} />
      <TextArea label="Notes" value={profile.notes} onChange={(v) => onChange({ notes: v })} rows={2} />

      <RemoveRow label="agenda" onRemove={onRemove} />
    </Panel>
  );
}

function ResearchEditor({ profile, worldOptions, siteOptions, onChange, onRemove }: { profile: ResearchProgram; worldOptions: Opts; siteOptions: Opts; onChange: (p: Partial<ResearchProgram>) => void; onRemove: () => void }) {
  return (
    <Panel tone="dark" title={profile.name || "Programme"}
      label={<Tag variant={STATUS_TONE[profile.status] as never} size="sm">{profile.status}</Tag>}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "var(--space-4)" }}>
        <Field label="Name" value={profile.name} onChange={(v) => onChange({ name: v })} />
        <Field label="Subject" value={profile.subject} onChange={(v) => onChange({ subject: v })} placeholder="Builder Tech" />
        <Selector label="Status" value={profile.status} onChange={(v) => onChange({ status: v as ResearchProgram["status"] })} options={RESEARCH_STATUSES} />
        <Field label="Sponsor" value={profile.sponsor} onChange={(v) => onChange({ sponsor: v })} />
        <Selector label="World" value={profile.worldId ?? ""} onChange={(v) => onChange({ worldId: v || undefined })} options={worldOptions} />
        <Selector label="Site" value={profile.siteId ?? ""} onChange={(v) => onChange({ siteId: v || undefined })} options={siteOptions} />
      </div>

      <Divider label="State of the work" />
      <TextArea label="Findings so far" value={profile.findings} onChange={(v) => onChange({ findings: v })} rows={3} />
      <TextArea label="Risk (and who pays it)" value={profile.risk} onChange={(v) => onChange({ risk: v })} rows={2} />
      <TextArea label="What it needs to move" value={profile.requirements} onChange={(v) => onChange({ requirements: v })} rows={2} />
      <TextArea label="What finishing it puts in play" value={profile.unlocks} onChange={(v) => onChange({ unlocks: v })} rows={2} />

      <ClockEditor clock={profile.clock} onChange={(clock) => onChange({ clock })} variant="engine" />
      <TextArea label="Notes" value={profile.notes} onChange={(v) => onChange({ notes: v })} rows={2} />

      <RemoveRow label="programme" onRemove={onRemove} />
    </Panel>
  );
}

/** A clock, shown as the same segmented track the rest of the console uses. */
function ClockEditor({ clock, onChange, variant }: { clock: Clock; onChange: (c: Clock) => void; variant: "pressure" | "engine" }) {
  const set = (patch: Partial<Clock>) => onChange({ ...clock, ...patch });
  const step = (d: number) => set({ filled: Math.max(0, Math.min(clock.total, clock.filled + d)) });
  /** Cycle through the usual clock sizes, keeping filled inside the new total. */
  const resize = () => {
    const total = CLOCK_SIZES[(CLOCK_SIZES.indexOf(clock.total) + 1) % CLOCK_SIZES.length];
    set({ total, filled: Math.min(clock.filled, total) });
  };
  return (
    <>
      <Divider label="Clock" />
      <div style={{ display: "flex", gap: "var(--space-4)", alignItems: "flex-end", flexWrap: "wrap" }}>
        <div style={{ flex: "1 1 220px" }}>
          <Field label="Clock name" value={clock.name} onChange={(v) => set({ name: v })} />
        </div>
        <PressureTrack variant={variant} filled={clock.filled} total={clock.total} />
        <div style={{ display: "flex", gap: "var(--space-2)" }}>
          <Button size="sm" variant="secondary" onClick={() => step(-1)}>-1</Button>
          <Button size="sm" variant="secondary" onClick={() => step(1)}>+1</Button>
          <Button size="sm" variant="ghost" title="Cycle the clock size" onClick={() => resize()}>{clock.total} segs</Button>
        </div>
      </div>
      <Field label="Caption" value={clock.caption} onChange={(v) => set({ caption: v })} />
    </>
  );
}

/** Edit a string list as one line per entry. Blank lines are dropped. */
function ListField({ label, values, onChange }: { label: string; values: string[]; onChange: (v: string[]) => void }) {
  return (
    <TextArea label={label} rows={Math.max(2, values.length + 1)} value={values.join("\n")}
      onChange={(v) => onChange(v.split("\n").filter((line, i, all) => line.trim() !== "" || i < all.length - 1))} />
  );
}

/** Import and export the whole dossier as one JSON pack. */
function PackConsole({ content }: { content: DossierContent }) {
  const install = useDossierStore((s) => s.install);
  const clear = useDossierStore((s) => s.clear);
  const [text, setText] = React.useState("");
  const [errors, setErrors] = React.useState<string[]>([]);
  const warnings = danglingRefs(content);

  const held = exportPack(content, { id: "campaign", name: "Campaign Dossier", author: "", version: "1", summary: "" });
  const heldJson = JSON.stringify(held, null, 2);

  const doImport = () => {
    const parsed = parsePackJson(text);
    if (!parsed.ok) {
      setErrors(parsed.errors);
      return;
    }
    setErrors([]);
    const result = install(parsed.pack);
    const summary = `${result.added} added, ${result.replaced} updated`;
    toast.ok(`Installed ${parsed.pack.meta.name}: ${summary}.`);
    logEvent("note", parsed.pack.meta.name, `Campaign Pack installed (${packSummary(parsed.pack)}): ${summary}.`);
    setText("");
  };

  const copyHeld = async () => {
    try {
      await navigator.clipboard.writeText(heldJson);
      toast.ok("Dossier copied as pack JSON.");
    } catch {
      toast.warn("Could not reach the clipboard. Select the text below and copy it.");
    }
  };

  return (
    <Panel tone="dark" title="Campaign Pack" label={`${heldJson.length.toLocaleString()} chars held`}>
      <p style={{ ...hint, marginTop: 0 }}>
        Paste a pack below and install it. Records merge by id, so re-importing an edited pack updates
        what is already here instead of duplicating it. Nothing is overwritten that the pack does not mention.
      </p>
      <TextArea label="Pack JSON" value={text} onChange={setText} rows={12} mono />
      <div style={{ display: "flex", gap: "var(--space-2)", marginTop: "var(--space-3)", flexWrap: "wrap" }}>
        <Button size="sm" variant="primary" disabled={!text.trim()} onClick={doImport}>Install pack</Button>
        <Button size="sm" variant="secondary" onClick={copyHeld}>Copy dossier as pack</Button>
        <span style={{ marginLeft: "auto" }}>
          <ConfirmButton variant="ghost" size="sm" confirmLabel="Confirm, delete all authored content" onConfirm={clear}>
            Clear dossier
          </ConfirmButton>
        </span>
      </div>

      {errors.length > 0 && (
        <Notice tone="danger" title="Pack rejected" lines={errors} />
      )}
      {warnings.length > 0 && (
        <Notice tone="warn" title="Unresolved references" lines={warnings} />
      )}

      <Divider label="Current dossier" />
      <textarea readOnly value={heldJson} rows={14}
        style={{ background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-300)", width: "100%", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", resize: "vertical" }} />
    </Panel>
  );
}

function Notice({ tone, title, lines }: { tone: "danger" | "warn"; title: string; lines: string[] }) {
  return (
    <div style={{ marginTop: "var(--space-4)", border: `1px solid ${tone === "danger" ? "var(--rust-600)" : "var(--ink-600)"}`, padding: "var(--space-3)" }}>
      <Tag variant={tone} size="sm">{title}</Tag>
      <ul style={{ margin: "var(--space-2) 0 0", paddingLeft: "var(--space-5)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>
        {lines.map((line) => <li key={line}>{line}</li>)}
      </ul>
    </div>
  );
}
