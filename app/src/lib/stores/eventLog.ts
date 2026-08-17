import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Session event log: the things that happen at the table which are not dice.
 * Damage and Wounds, Shock results, Heat moving, Pressure advancing, gear
 * spent. Rolls live in `rollLog` because they already have a cloud-sync seam
 * (the campaign's roll_log table); the Session Log view merges both streams by
 * time so the table reads one history.
 */
export type EventKind = "damage" | "wound" | "shock" | "heat" | "pressure" | "gear" | "note";

/** Tag variant used to colour each kind in the feed. */
export const EVENT_TONE: Record<EventKind, "danger" | "dead" | "engine" | "warn" | "rust" | "neutral"> = {
  damage: "rust",
  wound: "danger",
  shock: "engine",
  heat: "warn",
  pressure: "warn",
  gear: "neutral",
  note: "neutral",
};

export interface LogEvent {
  id: string;
  kind: EventKind;
  /** Who or what the entry concerns (a combatant, a location, a region). */
  subject: string;
  /** One-line statement of what happened. */
  text: string;
  createdAt: string;
}

interface EventLogState {
  events: LogEvent[];
  add: (e: Omit<LogEvent, "id" | "createdAt">) => void;
  clear: () => void;
}

const MAX_EVENTS = 200;

function newEventId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export const useEventLog = create<EventLogState>()(
  persist(
    (set) => ({
      events: [],
      add: (e) =>
        set((s) => ({
          events: [{ ...e, id: newEventId(), createdAt: new Date().toISOString() }, ...s.events].slice(0, MAX_EVENTS),
        })),
      clear: () => set({ events: [] }),
    }),
    { name: "dod-event-log-v1" },
  ),
);

/** Record an event without subscribing a component to the store. */
export const logEvent = (kind: EventKind, subject: string, text: string) =>
  useEventLog.getState().add({ kind, subject, text });
