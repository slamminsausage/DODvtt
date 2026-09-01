import React from "react";
import { ConfirmButton } from "@/ui";

/**
 * The small form primitives the GM console's record editors share (Campaign
 * State, Dossier). Plain inline styles with the design tokens, matching the
 * rest of the console.
 */

export const inputStyle: React.CSSProperties = {
  background: "var(--ink-void)", border: "1px solid var(--ink-600)", color: "var(--bone-50)",
  padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", width: "100%",
};

export const hint: React.CSSProperties = {
  fontFamily: "var(--font-body)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", margin: "var(--space-2) 0 0",
};

export const chip = (on: boolean): React.CSSProperties => ({
  cursor: "pointer", padding: "var(--space-2) var(--space-3)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)",
  border: `1px solid ${on ? "var(--signal-amber)" : "var(--ink-600)"}`,
  background: on ? "var(--signal-amber-dim)" : "var(--ink-void)",
  color: on ? "var(--ink-void)" : "var(--bone-300)",
});

export function Field({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <span className="dod-label">{label}</span>
      <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} style={inputStyle} />
    </label>
  );
}

export function TextArea({ label, value, onChange, rows, mono }: { label: string; value: string; onChange: (v: string) => void; rows: number; mono?: boolean }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)", marginTop: "var(--space-3)" }}>
      <span className="dod-label">{label}</span>
      <textarea value={value} rows={rows} onChange={(e) => onChange(e.target.value)}
        style={{ ...inputStyle, resize: "vertical", fontFamily: mono ? "var(--font-mono)" : "var(--font-body)" }} />
    </label>
  );
}

export function Selector({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: "var(--space-2)" }}>
      <span className="dod-label">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} style={inputStyle}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );
}

export function Divider({ label }: { label: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "var(--space-3)", margin: "var(--space-5) 0 var(--space-2)" }}>
      <span className="dod-label" style={{ color: "var(--signal-amber)", whiteSpace: "nowrap" }}>{label}</span>
      <span style={{ flex: 1, height: 1, background: "var(--ink-700)" }} />
    </div>
  );
}

export function RowButton({ active, onClick, title, sub, tag }: { active: boolean; onClick: () => void; title: string; sub: string; tag?: React.ReactNode }) {
  return (
    <button onClick={onClick} style={{ all: "unset", cursor: "pointer", display: "flex", justifyContent: "space-between", alignItems: "center", gap: "var(--space-2)", padding: "var(--space-2) var(--space-3)", borderBottom: "1px solid var(--ink-800)", background: active ? "var(--ink-800)" : "transparent" }}>
      <span style={{ minWidth: 0 }}>
        <span style={{ display: "block", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "var(--fs-body-s)", color: "var(--bone-100)" }}>{title}</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)" }}>{sub}</span>
      </span>
      {tag}
    </button>
  );
}

export function RemoveRow({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <div style={{ display: "flex", justifyContent: "flex-end", marginTop: "var(--space-4)" }}>
      <ConfirmButton variant="ghost" size="sm" confirmLabel={`Confirm, delete this ${label}`} onConfirm={onRemove}>Delete {label}</ConfirmButton>
    </div>
  );
}
