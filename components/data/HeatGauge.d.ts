import * as React from "react";

/**
 * Heat gauge props.
 * @startingPoint section="Game" subtitle="Region Heat gauge with state zones" viewport="700x140"
 */
export interface HeatGaugeProps {
  /** Current Heat value (0–24, clamps; 20+ = Intervention). @default 0 */
  value?: number;
  /** Optional region name shown in the label. */
  region?: string;
  style?: React.CSSProperties;
}

/** Zoned Heat reading across the five Consensus states (Dormant → Intervention). */
export function HeatGauge(props: HeatGaugeProps): React.JSX.Element;
