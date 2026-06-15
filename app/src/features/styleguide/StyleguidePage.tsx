import React from "react";
import {
  Button, Panel, Tag, Stamp, Divider,
  DicePool, HeatGauge, PressureTrack, StatBlock,
} from "@/ui";
import { CHARACTERISTICS } from "@/game/characteristics";

/**
 * Styleguide — renders every ported component for visual-parity checks against
 * the original CDN demos. Phase-0 verification surface.
 */
export function StyleguidePage() {
  const [heat, setHeat] = React.useState(11);
  const [fill, setFill] = React.useState(5);

  return (
    <div style={{ maxWidth: "var(--w-content)", display: "flex", flexDirection: "column", gap: "var(--space-8)" }}>
      <div>
        <Stamp size="sm">Design System</Stamp>
        <h1 style={{ fontSize: "var(--fs-display-m)", marginTop: "var(--space-3)" }}>Component Styleguide</h1>
      </div>

      <Section title="Buttons">
        <Row>
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="engine">Engine</Button>
          <Button chamfer>Chamfer</Button>
          <Button disabled>Disabled</Button>
        </Row>
      </Section>

      <Section title="Tags">
        <Row>
          <Tag>Neutral</Tag>
          <Tag variant="rust">Rust</Tag>
          <Tag variant="engine" dot>Active</Tag>
          <Tag variant="ok">Functional</Tag>
          <Tag variant="warn">Worn</Tag>
          <Tag variant="danger">Damaged</Tag>
          <Tag variant="dead">Broken</Tag>
          <Tag role="Gunman">Gunman</Tag>
          <Tag role="Mechanic">Mechanic</Tag>
        </Row>
      </Section>

      <Section title="Stamps & Dividers">
        <Row>
          <Stamp color="rust">Classified</Stamp>
          <Stamp color="heat">Hot Zone</Stamp>
          <Stamp color="engine">Telemetry</Stamp>
        </Row>
        <Divider label="Registration Mark" tone="accent" />
      </Section>

      <Section title="Panels">
        <Row>
          <Panel tone="dark" title="Dark Panel" label="DOD-01" style={{ width: 260 }}>Surface plate on ink.</Panel>
          <Panel tone="paper" title="Paper Panel" label="FIELD" style={{ width: 260 }}>Field document on bone stock.</Panel>
          <Panel tone="sunken" ticks title="Ticked" label="REG" style={{ width: 260 }}>With registration ticks.</Panel>
        </Row>
      </Section>

      <Section title="StatBlocks (the six Characteristics)">
        <Row>
          {CHARACTERISTICS.map((c, i) => (
            <StatBlock key={c.abbr} abbr={c.abbr} value={12 + i * 2} active={i === 0} />
          ))}
        </Row>
      </Section>

      <Section title="DicePool">
        <DicePool values={[4, 6, 2, 5, 6, 3]} label="6d6 pool" />
      </Section>

      <Section title="HeatGauge (interactive)">
        <div style={{ maxWidth: 420 }}>
          <HeatGauge value={heat} region="The Dry" />
          <Row style={{ marginTop: "var(--space-4)" }}>
            <Button size="sm" variant="secondary" onClick={() => setHeat((h) => Math.max(0, h - 1))}>− Heat</Button>
            <Button size="sm" variant="secondary" onClick={() => setHeat((h) => Math.min(24, h + 1))}>+ Heat</Button>
          </Row>
        </div>
      </Section>

      <Section title="PressureTrack (interactive)">
        <div style={{ maxWidth: 420 }}>
          <PressureTrack filled={fill} total={8} label="Water Stability Collapse" caption="Track fills → rationing at 60% reduction." />
          <Row style={{ marginTop: "var(--space-4)" }}>
            <Button size="sm" variant="secondary" onClick={() => setFill((f) => Math.max(0, f - 1))}>− Fill</Button>
            <Button size="sm" variant="secondary" onClick={() => setFill((f) => Math.min(8, f + 1))}>+ Fill</Button>
          </Row>
        </div>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <div className="dod-label" style={{ marginBottom: "var(--space-4)" }}>{title}</div>
      {children}
    </section>
  );
}

function Row({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return <div style={{ display: "flex", gap: "var(--space-4)", flexWrap: "wrap", alignItems: "center", ...style }}>{children}</div>;
}
