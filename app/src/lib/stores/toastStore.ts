import { create } from "zustand";

export type ToastVariant = "ok" | "error" | "warn" | "info";

export interface Toast {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastState {
  toasts: Toast[];
  add: (message: string, variant?: ToastVariant) => void;
  remove: (id: string) => void;
}

function newId(): string {
  return typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  add: (message, variant = "info") => {
    const id = newId();
    set((s) => ({ toasts: [...s.toasts, { id, message, variant }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })), 4500);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));

/** Callable from outside React (e.g. sync hooks, repos). */
export const toast = {
  ok:    (message: string) => useToastStore.getState().add(message, "ok"),
  error: (message: string) => useToastStore.getState().add(message, "error"),
  warn:  (message: string) => useToastStore.getState().add(message, "warn"),
  info:  (message: string) => useToastStore.getState().add(message, "info"),
};
