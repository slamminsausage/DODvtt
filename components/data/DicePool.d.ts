import * as React from "react";

/**
 * Dice pool props.
 * @startingPoint section="Game" subtitle="Dice pool with success scoring" viewport="700x180"
 */
export interface DicePoolProps {
  /** Explicit die face values (1–6). Enables success scoring & total. */
  values?: number[] | null;
  /** Render N un-rolled (faded) dice instead of explicit values. */
  count?: number | null;
  /** Die edge length in px. @default 36 */
  size?: number;
  /** Show the net-success tally (only with `values`). @default true */
  showTotal?: boolean;
  /** Mono caption above the pool. */
  label?: React.ReactNode;
  style?: React.CSSProperties;
}

/** A pool of d6 with Dead Orbit Decay success scoring (4–5 = 1 success, 6 = 2). */
export function DicePool(props: DicePoolProps): React.JSX.Element;
