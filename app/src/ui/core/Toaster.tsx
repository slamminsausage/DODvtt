import { useToastStore, type ToastVariant } from "@/lib/stores/toastStore";

const BORDER: Record<ToastVariant, string> = {
  ok:    "var(--status-ok)",
  error: "var(--heat-400)",
  warn:  "var(--signal-amber)",
  info:  "var(--bone-400)",
};

export function Toaster() {
  const { toasts, remove } = useToastStore();
  if (toasts.length === 0) return null;
  return (
    <div
      role="region"
      aria-live="polite"
      aria-label="Notifications"
      style={{
        position: "fixed",
        bottom: "var(--space-6)",
        right: "var(--space-6)",
        zIndex: 9000,
        display: "flex",
        flexDirection: "column",
        gap: "var(--space-2)",
        maxWidth: 380,
        width: "calc(100vw - var(--space-7))",
        pointerEvents: "none",
      }}
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "var(--space-4)",
            padding: "var(--space-3) var(--space-4)",
            background: "var(--ink-900)",
            border: `1px solid ${BORDER[t.variant]}`,
            borderLeft: `3px solid ${BORDER[t.variant]}`,
            fontFamily: "var(--font-mono)",
            fontSize: "var(--fs-body-s)",
            color: "var(--bone-100)",
            pointerEvents: "all",
          }}
        >
          <span style={{ flex: 1 }}>{t.message}</span>
          <button
            onClick={() => remove(t.id)}
            aria-label="Dismiss notification"
            style={{ background: "none", border: "none", color: "var(--text-muted)", cursor: "pointer", padding: 0, fontSize: "var(--fs-title)", lineHeight: 1, flexShrink: 0 }}
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  );
}
