import React from "react";

interface Props {
  children: React.ReactNode;
  /** Changing this resets the boundary (e.g. the route path), so navigating
   *  away from a crashed page recovers without a full reload. */
  resetKey?: string;
  /** Optional label for what failed, surfaced in the fallback copy. */
  surface?: string;
}

interface State {
  error: Error | null;
}

/**
 * ErrorBoundary, the last line before a white screen. A render error in one
 * feature shows a themed, in-shell fallback (Engine telemetry voice) instead
 * of taking down the whole app. Resets when `resetKey` changes.
 */
export class ErrorBoundary extends React.Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidUpdate(prev: Props) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) {
      this.setState({ error: null });
    }
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[DOD] uncaught error in", this.props.surface ?? "app", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div
        role="alert"
        style={{
          maxWidth: "var(--w-prose)",
          margin: "var(--space-7) auto",
          border: "1px solid var(--ink-700)",
          borderLeft: "3px solid var(--heat-400)",
          background: "var(--ink-900)",
          padding: "var(--space-6)",
        }}
      >
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", textTransform: "uppercase", color: "var(--heat-400)" }}>
          Telemetry Fault
        </div>
        <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 900, textTransform: "uppercase", letterSpacing: "0.03em", color: "var(--bone-50)", margin: "var(--space-3) 0" }}>
          This surface stopped reporting
        </h2>
        <p style={{ fontFamily: "var(--font-body)", fontSize: "var(--fs-body-s)", color: "var(--bone-300)", marginBottom: "var(--space-4)" }}>
          {this.props.surface ? `The ${this.props.surface} ` : "A surface "}
          hit an unexpected error and was contained. The rest of the app is
          still live, switch surfaces, or reload to try again.
        </p>
        <pre style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-faint)", whiteSpace: "pre-wrap", marginBottom: "var(--space-4)" }}>
          {this.state.error.message}
        </pre>
        <button
          onClick={() => this.setState({ error: null })}
          style={{ background: "var(--rust-500)", border: "none", color: "var(--bone-50)", fontFamily: "var(--font-display)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", fontSize: "var(--fs-body-s)", padding: "var(--space-3) var(--space-5)", cursor: "pointer" }}
        >
          Retry
        </button>
      </div>
    );
  }
}
