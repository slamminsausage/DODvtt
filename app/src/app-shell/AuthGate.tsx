import React from "react";
import { useAuth } from "@/lib/auth";
import { Panel, Button, Stamp } from "@/ui";

/**
 * AuthGate — requires a signed-in user before rendering children. In local-only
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

function SignIn() {
  const { signInWithEmail } = useAuth();
  const [email, setEmail] = React.useState("");
  const [sent, setSent] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await signInWithEmail(email);
    if (error) setError(error);
    else setSent(true);
  }

  return (
    <Centered>
      <div style={{ width: 380 }}>
        <Stamp color="rust" size="sm">Access Control</Stamp>
        <h1 style={{ fontSize: "var(--fs-display-s)", margin: "var(--space-4) 0 var(--space-5)" }}>Field Companion</h1>
        <Panel tone="dark" label="Consensus Interface">
          {sent ? (
            <p style={{ fontFamily: "var(--font-body)", color: "var(--text-body)" }}>
              A sign-in link has been dispatched to <strong>{email}</strong>. Check your inbox.
            </p>
          ) : (
            <form onSubmit={submit} style={{ display: "flex", flexDirection: "column", gap: "var(--space-4)" }}>
              <label className="dod-label" htmlFor="email">Operator Email</label>
              <input
                id="email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="operator@the-dry"
                style={{
                  background: "var(--ink-void)",
                  border: "1px solid var(--ink-600)",
                  color: "var(--bone-50)",
                  padding: "var(--space-3) var(--space-4)",
                  fontFamily: "var(--font-mono)",
                  fontSize: "var(--fs-body-s)",
                }}
              />
              {error && <span style={{ color: "var(--heat-400)", fontSize: "var(--fs-body-s)" }}>{error}</span>}
              <Button type="submit">Request Link</Button>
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
