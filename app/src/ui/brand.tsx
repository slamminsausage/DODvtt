import React from "react";

interface BrandMarkProps {
  size?: number;
  opacity?: number;
  decorative?: boolean;
  /** Mark color. Defaults to rust; pass any CSS color/var to match nearby text. */
  color?: string;
  style?: React.CSSProperties;
}

/** Source SVG silhouette, used as a mask so the mark can be tinted any color. */
const MARK_SRC = "/dod-mark.svg";
/** Native artwork aspect ratio (viewBox 0 0 216 144). */
const MARK_RATIO = "216 / 144";

/** Dead Orbit Decay mark for page branding and quiet system watermarking. */
export function BrandMark({ size = 84, opacity = 0.32, decorative = true, color = "var(--rust-400)", style }: BrandMarkProps) {
  const label = decorative ? undefined : "Dead Orbit Decay mark";

  return (
    <div
      aria-hidden={decorative || undefined}
      aria-label={label}
      role={decorative ? undefined : "img"}
      style={{
        width: size,
        aspectRatio: MARK_RATIO,
        opacity,
        background: color,
        WebkitMaskImage: `url(${MARK_SRC})`,
        maskImage: `url(${MARK_SRC})`,
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
        WebkitMaskSize: "contain",
        maskSize: "contain",
        ...style,
      }}
    />
  );
}
