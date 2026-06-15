import { Panel, Stamp } from "@/ui";

/**
 * Placeholder for features arriving in later phases (character builder, GM map,
 * resolution engine). Keeps navigation whole while the app is built out.
 */
export function ComingSoon({ title, phase, blurb }: { title: string; phase: string; blurb: string }) {
  return (
    <div style={{ maxWidth: "var(--w-prose)" }}>
      <Stamp color="engine" size="sm">{phase}</Stamp>
      <h1 style={{ fontSize: "var(--fs-display-m)", margin: "var(--space-4) 0 var(--space-5)" }}>{title}</h1>
      <Panel tone="dark" label="Roadmap">
        <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body)", lineHeight: "var(--lh-body)", color: "var(--text-body)" }}>
          {blurb}
        </p>
      </Panel>
    </div>
  );
}
