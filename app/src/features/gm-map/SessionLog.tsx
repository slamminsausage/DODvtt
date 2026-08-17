import React from "react";
import { Panel, Button, Tag, ConfirmButton } from "@/ui";
import { useRollLog } from "@/lib/stores/rollLog";
import { useEventLog, EVENT_TONE, type EventKind } from "@/lib/stores/eventLog";

/**
 * Session Log: one history of the table. Rolls come from the roll log (which
 * is campaign-synced through the roll_log table) and everything else from the
 * event log; the two are merged by time so the record reads in order.
 */
type Row =
  | { kind: "roll"; at: string; id: string; label: string; body: string; tone: string; tag: string }
  | { kind: "event"; at: string; id: string; label: string; body: string; tone: string; tag: string };

const BAND_TONE: Record<string, string> = {
  catastrophic: "dead", failure: "danger", cost: "warn", success: "ok", critical: "engine",
};

const FILTERS = ["all", "rolls", "damage", "heat"] as const;
type Filter = (typeof FILTERS)[number];

/** Which event kinds each filter admits. */
const FILTER_KINDS: Record<Exclude<Filter, "all" | "rolls">, EventKind[]> = {
  damage: ["damage", "wound", "shock"],
  heat: ["heat", "pressure"],
};

export function SessionLog() {
  const rolls = useRollLog((s) => s.entries);
  const clearRolls = useRollLog((s) => s.clear);
  const events = useEventLog((s) => s.events);
  const clearEvents = useEventLog((s) => s.clear);
  const [filter, setFilter] = React.useState<Filter>("all");

  const rows: Row[] = React.useMemo(() => {
    const r: Row[] = rolls.map((e) => ({
      kind: "roll" as const,
      at: e.createdAt,
      id: e.id,
      label: e.intent,
      body: `${e.pool}d6 → ${e.values.join(" ")} · ${e.successes} sux${e.difficulty ? ` − ${e.difficulty} opp` : ""} · Net ${e.net >= 0 ? `+${e.net}` : e.net}`,
      tone: BAND_TONE[e.band] ?? "neutral",
      tag: e.bandLabel,
    }));
    const v: Row[] = events.map((e) => ({
      kind: "event" as const,
      at: e.createdAt,
      id: e.id,
      label: e.subject,
      body: e.text,
      tone: EVENT_TONE[e.kind],
      tag: e.kind,
    }));
    return [...r, ...v].sort((a, b) => b.at.localeCompare(a.at));
  }, [rolls, events]);

  const shown = rows.filter((row) => {
    if (filter === "all") return true;
    if (filter === "rolls") return row.kind === "roll";
    return row.kind === "event" && FILTER_KINDS[filter].includes(row.tag as EventKind);
  });

  const time = (iso: string) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div style={{ maxWidth: "var(--w-content)" }}>
      <Panel tone="dark" title="Session Log" label={`${rows.length} entries`}>
        <div style={{ display: "flex", gap: "var(--space-2)", marginBottom: "var(--space-4)", flexWrap: "wrap", alignItems: "center" }}>
          {FILTERS.map((f) => (
            <Button key={f} size="sm" variant={filter === f ? "primary" : "secondary"} onClick={() => setFilter(f)}>
              {f === "all" ? "Everything" : f[0].toUpperCase() + f.slice(1)}
            </Button>
          ))}
          <span style={{ marginLeft: "auto" }}>
            <ConfirmButton variant="ghost" size="sm" confirmLabel="Confirm, clear the whole log"
              onConfirm={() => { clearRolls(); clearEvents(); }}>
              Clear log
            </ConfirmButton>
          </span>
        </div>

        {shown.length === 0 ? (
          <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--text-faint)" }}>
            Nothing recorded yet. Rolls, damage, Wounds, Shock, and Heat movement land here as they happen.
          </p>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {shown.map((row) => (
              <div key={row.id} style={{ display: "flex", gap: "var(--space-3)", alignItems: "baseline", padding: "var(--space-2) 0", borderBottom: "1px solid var(--ink-800)" }}>
                <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", minWidth: 44 }}>{time(row.at)}</span>
                <Tag variant={row.tone as never} size="sm">{row.tag}</Tag>
                <span style={{ minWidth: 0, flex: 1 }}>
                  <span style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{row.label}</span>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>{row.body}</span>
                </span>
              </div>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}
