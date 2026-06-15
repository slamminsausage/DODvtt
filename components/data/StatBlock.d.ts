import * as React from "react";

export interface StatBlockProps {
  /** Characteristic abbreviation. @default "STR" */
  abbr?: "STR" | "AGI" | "INT" | "WIL" | "CHA" | "TEC" | string;
  /** Point value (every 6 points = 1d6). @default 12 */
  value?: number;
  /** Full name for the tooltip (defaults from abbr). */
  name?: string;
  /** Highlighted / selected state. @default false */
  active?: boolean;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  style?: React.CSSProperties;
}

/** A single Characteristic plate showing value and derived dice pool. */
export function StatBlock(props: StatBlockProps): React.JSX.Element;
