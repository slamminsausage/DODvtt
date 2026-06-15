import * as React from "react";

export interface DividerProps {
  /** Optional mono label rendered inline with a rust tick. */
  label?: React.ReactNode;
  /** Label position. @default "left" */
  align?: "left" | "center" | "right";
  /** @default "default" */
  tone?: "default" | "accent";
  style?: React.CSSProperties;
}

/** Hairline rule with an optional tracked mono label and rust tick. */
export function Divider(props: DividerProps): React.JSX.Element;
