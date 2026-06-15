import * as React from "react";

/**
 * Segmented track props.
 * @startingPoint section="Game" subtitle="Segmented Pressure / Bubble track" viewport="700x140"
 */
export interface PressureTrackProps {
  /** Segments currently filled. @default 0 */
  filled?: number;
  /** Total segments (4 / 6 / 8 / 10 for Pressure severity). @default 8 */
  total?: number;
  /** Mono label at the track's left. */
  label?: React.ReactNode;
  /** Small body caption beneath the track. */
  caption?: React.ReactNode;
  /** Color intent. @default "pressure" */
  variant?: "pressure" | "heat" | "engine" | "grit" | "bubble";
  /** Segment shape. @default "square" (bubble variant forces circle) */
  shape?: "square" | "circle";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  style?: React.CSSProperties;
}

/** Segmented track for Pressure, Heat, Grit, or Bubble advancement. */
export function PressureTrack(props: PressureTrackProps): React.JSX.Element;
