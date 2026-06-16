import React from "react";

interface BrandMarkProps {
  size?: number;
  opacity?: number;
  decorative?: boolean;
  style?: React.CSSProperties;
}

/** Dead Orbit Decay mark for page branding and quiet system watermarking. */
export function BrandMark({ size = 84, opacity = 0.32, decorative = true, style }: BrandMarkProps) {
  return (
    <img
      src="/dod-mark-rust.svg"
      alt={decorative ? "" : "Dead Orbit Decay mark"}
      aria-hidden={decorative || undefined}
      style={{ width: size, height: "auto", opacity, display: "block", objectFit: "contain", ...style }}
    />
  );
}
