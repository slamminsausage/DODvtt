import { Suspense } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/lib/auth";
import { BrandMark, Tag } from "@/ui";
import { ErrorBoundary } from "./ErrorBoundary";

const NAV = [
  { to: "/", label: "Quickstart", end: true },
  { to: "/codex", label: "Codex" },
  { to: "/characters", label: "Characters" },
  { to: "/map", label: "The Dry" },
  { to: "/resolution", label: "Resolution" },
  { to: "/campaigns", label: "Campaigns" },
  { to: "/styleguide", label: "Styleguide" },
];

/** AppLayout, the persistent shell: brand bar, primary nav, content outlet. */
export function AppLayout() {
  const { user, localOnly, signOut } = useAuth();
  const { pathname } = useLocation();

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>
      <BrandMark
        size={520}
        opacity={0.035}
        style={{ position: "fixed", right: "-120px", bottom: "-120px", pointerEvents: "none", filter: "grayscale(1)", zIndex: 0 }}
      />
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: "var(--z-sticky)" as unknown as number,
          display: "flex",
          alignItems: "center",
          gap: "var(--space-7)",
          padding: "var(--space-4) var(--space-7)",
          background: "var(--ink-900)",
          borderBottom: "1px solid var(--ink-700)",
        }}
      >
        <NavLink to="/" style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "var(--space-3)" }}>
          <img src="/dod-mark-rust.svg" alt="Dead Orbit Decay" style={{ height: 44, width: "auto", display: "block" }} />
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", letterSpacing: "var(--ls-label)", color: "var(--rust-400)" }}>V2</span>
        </NavLink>

        <nav style={{ display: "flex", gap: "var(--space-2)", flexWrap: "wrap" }}>
          {NAV.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.end}
              style={({ isActive }) => ({
                fontFamily: "var(--font-display)",
                fontWeight: 700,
                textTransform: "uppercase",
                letterSpacing: "0.06em",
                fontSize: "var(--fs-body-s)",
                padding: "var(--space-2) var(--space-3)",
                color: isActive ? "var(--bone-50)" : "var(--text-muted)",
                borderBottom: `2px solid ${isActive ? "var(--rust-500)" : "transparent"}`,
              })}
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: "var(--space-4)" }}>
          {localOnly ? (
            <Tag variant="warn" dot>Local Mode</Tag>
          ) : (
            <>
              <span style={{ fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", color: "var(--text-muted)" }}>{user?.email}</span>
              <button
                onClick={() => signOut()}
                style={{ background: "transparent", border: "1px solid var(--ink-600)", color: "var(--bone-300)", fontFamily: "var(--font-mono)", fontSize: "var(--fs-micro)", textTransform: "uppercase", letterSpacing: "var(--ls-label)", padding: "var(--space-2) var(--space-3)", cursor: "pointer" }}
              >
                Sign Out
              </button>
            </>
          )}
        </div>
      </header>

      <main className="dod-main" style={{ flex: 1, padding: "var(--space-7)", width: "100%", maxWidth: "var(--w-wide)", margin: "0 auto", position: "relative", zIndex: 1 }}>
        <ErrorBoundary resetKey={pathname} surface="surface">
          <Suspense fallback={<span className="dod-label">Loading…</span>}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>
    </div>
  );
}
