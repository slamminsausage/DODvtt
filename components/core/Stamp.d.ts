import * as React from "react";

export interface StampProps {
  children?: React.ReactNode;
  /** @default "rust" */
  color?: "rust" | "heat" | "engine" | "bone" | "ink";
  /** Rotation in degrees. @default -4 */
  angle?: number;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Double-line border ring. @default true */
  double?: boolean;
  /** Apply a grungy eroded mask (can reduce legibility). @default false */
  distress?: boolean;
  style?: React.CSSProperties;
}

/** Rotated, bordered ink stamp — CLASSIFIED / FIELD DOCUMENT framing. */
export function Stamp(props: StampProps): React.JSX.Element;
