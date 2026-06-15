import * as React from "react";

/**
 * Primary action control props.
 * @startingPoint section="Core" subtitle="Buttons in every intent & size" viewport="700x220"
 */
export interface ButtonProps {
  children?: React.ReactNode;
  /** Visual intent. @default "primary" */
  variant?: "primary" | "secondary" | "ghost" | "danger" | "engine";
  /** @default "md" */
  size?: "sm" | "md" | "lg";
  /** Apply the signature top-right chamfer notch. @default false */
  chamfer?: boolean;
  disabled?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  type?: "button" | "submit" | "reset";
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  style?: React.CSSProperties;
}

/** Primary action control — hard-edged, uppercase, stamped. */
export function Button(props: ButtonProps): React.JSX.Element;
