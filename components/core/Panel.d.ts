import * as React from "react";

/**
 * Field-document surface container props.
 * @startingPoint section="Core" subtitle="Document-style panels & plates" viewport="700x320"
 */
export interface PanelProps {
  children?: React.ReactNode;
  /** Display-cased header title. */
  title?: React.ReactNode;
  /** Mono label shown at the right of the header (e.g. a doc code). */
  label?: React.ReactNode;
  /** Surface tone. @default "dark" */
  tone?: "dark" | "sunken" | "paper" | "void";
  /** Corner registration ticks. @default false */
  ticks?: boolean;
  /** Signature chamfered corners. @default false */
  chamfer?: boolean;
  /** Rust accent top border. @default false */
  accent?: boolean;
  /** Procedural grain overlay. @default true */
  grain?: boolean;
  style?: React.CSSProperties;
  bodyStyle?: React.CSSProperties;
}

/** Field-document surface container with optional stamped header & ticks. */
export function Panel(props: PanelProps): React.JSX.Element;
