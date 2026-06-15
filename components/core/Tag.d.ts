import * as React from "react";

export interface TagProps {
  children?: React.ReactNode;
  /** Semantic intent. @default "neutral" */
  variant?: "neutral" | "rust" | "engine" | "ok" | "warn" | "danger" | "dead" | "solid";
  /** Shortcut to color by Gunslinger role (overrides variant). */
  role?: "Gunman" | "Mechanic" | "Wanderer" | "Speaker" | "Outlaw" | "Pugilist" | null;
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Signature corner notch. @default true */
  notch?: boolean;
  /** Show a leading status dot. @default false */
  dot?: boolean;
  style?: React.CSSProperties;
}

/**
 * Compact status / role / heat chip — mono, uppercase, notched.
 */
export function Tag(props: TagProps): React.JSX.Element;
