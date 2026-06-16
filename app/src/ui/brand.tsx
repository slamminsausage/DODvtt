import React from "react";

interface BrandMarkProps {
  size?: number;
  opacity?: number;
  decorative?: boolean;
  style?: React.CSSProperties;
}

/** Dead Orbit Decay mark for page branding and quiet system watermarking. */
export function BrandMark({ size = 84, opacity = 0.32, decorative = true, style }: BrandMarkProps) {
  const label = decorative ? undefined : "Dead Orbit Decay mark";

  return (
    <div
      aria-hidden={decorative || undefined}
      aria-label={label}
      role={decorative ? undefined : "img"}
      style={{
        width: size,
        aspectRatio: "1 / 1",
        opacity,
        display: "grid",
        placeItems: "center",
        position: "relative",
        color: "var(--rust-400)",
        border: "1px solid currentColor",
        borderRadius: "50%",
        boxShadow: "inset 0 0 0 2px rgba(200, 93, 48, 0.14), 0 0 28px rgba(200, 93, 48, 0.12)",
        fontFamily: "var(--font-display)",
        fontWeight: 900,
        letterSpacing: "-0.08em",
        lineHeight: 1,
        textTransform: "uppercase",
        overflow: "hidden",
        ...style,
      }}
    >
      <span
        style={{
          position: "absolute",
          inset: "14%",
          border: "1px solid currentColor",
          borderRadius: "50%",
          opacity: 0.45,
        }}
      />
      <span
        style={{
          position: "absolute",
          width: "78%",
          height: 2,
          background: "currentColor",
          transform: "rotate(-18deg)",
          opacity: 0.7,
        }}
      />
      <span style={{ fontSize: Math.round(size * 0.26), transform: "translateX(-0.04em)" }}>DOD</span>
    </div>
  );
}
