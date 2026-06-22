import React from "react";
import { Button, type ButtonProps } from "./Button";

export interface ConfirmButtonProps extends ButtonProps {
  /** Label shown after the first click, while armed. */
  confirmLabel?: string;
  /** How long the armed state lasts before reverting (ms). */
  timeout?: number;
  /** Fired only on the confirming (second) click. */
  onConfirm: () => void;
}

/**
 * A two-click guard for destructive actions: the first click arms the button
 * (swapping in a confirm label) and the second within `timeout` commits. Cheaper
 * than a modal, and self-resets so a stray first click never strands the UI.
 */
export function ConfirmButton({
  children,
  confirmLabel = "Confirm?",
  timeout = 3000,
  onConfirm,
  variant = "ghost",
  ...rest
}: ConfirmButtonProps) {
  const [armed, setArmed] = React.useState(false);

  React.useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), timeout);
    return () => clearTimeout(t);
  }, [armed, timeout]);

  return (
    <Button
      {...rest}
      variant={armed ? "danger" : variant}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? confirmLabel : children}
    </Button>
  );
}
