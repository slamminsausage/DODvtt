import React from "react";
import { useAuth } from "@/lib/auth";
import { Panel, Button, Stamp } from "@/ui";

/**
 * AuthGate requires a signed-in user before rendering children. In local-only
 * mode (no Supabase env) a synthetic operator is always present, so the gate is
 * transparent.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <Centered><span className="dod-label">Establishing telemetry link…</span></Centered>;
  }
  if (!user) return <SignIn />;
  return <>{children}</>;
}

const inputStyle: React.CSSProperties = {
  background: "var(--ink-void)",
  border: "1px solid var(--ink-600)",
  color: "var(--bone-50)",
  padding: "var(--space-3) var(--space-4)",
  fontFamily: "var(--font-mono)",
  fontSize: "var(--fs-body-s)",
};

const switchBtnStyle: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "var(--heat-400)",
  cursor: "pointer",
  padding: 0,
  fontFamily: "inherit",
  fontSize: "inherit",
};

function SignIn() {
  const { signIn, signUp } = useAuth();
  const [mode, setMode] = React.useState<"signin" | "signup">("signin");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);
  const [submitting, setSubmitting] = React.useState(false);
  const [needsConfirmation, setNeedsConfirmation] = React.useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (mode === "signup") {
      if (password !== confirm) { setError("Passwords do not match."); return; }
      if (password.length < 8) { setError("Password must be at least 8 characters."); return; }
    }
    setSubmitting(true);
    try {
      if (mode === "signup") {
        const { error, needsConfirmation } = await signUp(email, password);
        if (error) setError(error);
        else if (needsConfirmation) setNeedsConfirmation(true);
        // else: Supabase returned a session — AuthProvider picks it up and
        // AuthGate re-renders automatically; no manual state needed.
      } else {
        const { error } = await signIn(email, password);
        if (error) setError(error);
      }
    } finally {
      setSubmitting(false);
    }
  }

  function switchMode(next: "signin" | "signup") {
    setMode(next);
    setError(null);
    setNeedsConfirmation(false);
    setPassword("");
    setConfirm("");
  }

  return (
    <Centered>
      <div style={{ width: 380 }}>
        <Stamp color="rust" size="sm">Access Control</Stamp>
        <h1 style={{ fontSize: "var(--fs-display-s)", margin: "var(--space-4) 0 var(--space-5)" }}>Field Companion</h1>
        <Panel tone="dark" label={mode === "signin" ? "Operator Sign-In" : "Create Account"}>
          {needsConfirmation ? (
            <p style={{ fontFamily: "var(--font-body)", color: "var(--text-body)" }}>
              Account created. Check your inbox to confirm <strong>{email}</strong>, then{" "}
              <button onClick={() => switchMode("signin")} style={switchBtnStyle}>sign in</button>.
            </p>
          ) : (
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <label className="dod-label" htmlFor="email">Operator Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@the-dry"
                style={inputStyle}
              />
              <label className="dod-label" htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                required
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
              />
              {mode === "signup" && (
                <>
                  <label className="dod-label" htmlFor="confirm">Confirm Password</label>
                  <input
                    id="confirm"
                    type="password"
                    required
                    autoComplete="new-password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    style={inputStyle}
                  />
                </>
              )}
              {error && <span role="alert" style={{ color: "var(--heat-400)", fontSize: "var(--fs-body-s)" }}>{error}</span>}
              <Button type="submit" disabled={submitting}>
                {submitting ? "Connecting…" : mode === "signin" ? "Sign In" : "Create Account"}
              </Button>
              <p style={{ margin: 0, fontSize: "var(--fs-body-s)", fontFamily: "var(--font-body)", color: "var(--text-muted)", textAlign: "center" }}>
                {mode === "signin" ? (
                  <>No account?{" "}<button type="button" onClick={() => switchMode("signup")} style={switchBtnStyle}>Create one</button></>
                ) : (
                  <>Have an account?{" "}<button type="button" onClick={() => switchMode("signin")} style={switchBtnStyle}>Sign in</button></>
                )}
              </p>
            </form>
          )}
        </Panel>
      </div>
    </Centered>
  );
}

function Centered({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "var(--space-7)" }}>
      {children}
    </div>
  );
}
