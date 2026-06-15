import React from "react";

/**
 * Button — the primary action control for Dead Orbit Decay.
 * Hard-edged, stamped, militant. Optional signature chamfer.
 */
export function Button({
  children,
  variant = "primary",
  size = "md",
  chamfer = false,
  disabled = false,
  iconLeft = null,
  iconRight = null,
  type = "button",
  onClick,
  style = {},
  ...rest
}) {
  const sizes = {
    sm: { padding: "6px 12px", fontSize: "11px", gap: "6px" },
    md: { padding: "9px 18px", fontSize: "13px", gap: "8px" },
    lg: { padding: "13px 26px", fontSize: "15px", gap: "10px" },
  };

  const variants = {
    primary: {
      background: "var(--rust-500)",
      color: "var(--bone-50)",
      border: "1px solid var(--rust-400)",
    },
    secondary: {
      background: "transparent",
      color: "var(--bone-100)",
      border: "1px solid var(--ink-500)",
    },
    ghost: {
      background: "transparent",
      color: "var(--bone-300)",
      border: "1px solid transparent",
    },
    danger: {
      background: "var(--heat-500)",
      color: "var(--bone-50)",
      border: "1px solid var(--heat-400)",
    },
    engine: {
      background: "transparent",
      color: "var(--signal-amber)",
      border: "1px solid var(--signal-amber-dim)",
    },
  };

  const base = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "var(--font-display)",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.1em",
    lineHeight: 1,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.4 : 1,
    transition: "background var(--dur-fast) var(--ease-mech), transform var(--dur-fast) var(--ease-mech), border-color var(--dur-fast) var(--ease-mech)",
    userSelect: "none",
    whiteSpace: "nowrap",
    borderRadius: "var(--radius-sm)",
    ...(chamfer ? { clipPath: "var(--clip-notch-tr)", borderRadius: 0 } : {}),
    ...sizes[size],
    ...variants[variant],
    ...style,
  };

  const [hover, setHover] = React.useState(false);
  const [active, setActive] = React.useState(false);

  const hoverStyle = !disabled && hover ? {
    primary: { background: "var(--rust-400)" },
    secondary: { borderColor: "var(--bone-400)", color: "var(--bone-50)" },
    ghost: { background: "var(--ink-800)", color: "var(--bone-100)" },
    danger: { background: "var(--heat-400)" },
    engine: { borderColor: "var(--signal-amber)", background: "rgba(216,162,62,0.08)" },
  }[variant] : {};

  const activeStyle = !disabled && active ? { transform: "translateY(1px)" } : {};

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => { setHover(false); setActive(false); }}
      onMouseDown={() => setActive(true)}
      onMouseUp={() => setActive(false)}
      style={{ ...base, ...hoverStyle, ...activeStyle }}
      {...rest}
    >
      {iconLeft}
      {children}
      {iconRight}
    </button>
  );
}
