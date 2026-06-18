import React from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase, isCloudEnabled } from "./supabase";

interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  /** True when running without a backend, everything stays on this device. */
  localOnly: boolean;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null; needsConfirmation: boolean }>;
  signOut: () => Promise<void>;
}

const AuthContext = React.createContext<AuthState | null>(null);

/** A synthetic local identity used when no backend is configured. */
const LOCAL_USER = { id: "local", email: "operator@the-dry" } as unknown as User;

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = React.useState<Session | null>(null);
  const [user, setUser] = React.useState<User | null>(isCloudEnabled ? null : LOCAL_USER);
  const [loading, setLoading] = React.useState(isCloudEnabled);

  React.useEffect(() => {
    if (!supabase) return;
    // Use onAuthStateChange as the single source of truth. It fires INITIAL_SESSION
    // on subscription so there is no separate getSession() race to worry about.
    const { data: sub } = supabase.auth.onAuthStateChange((_evt, s) => {
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const value: AuthState = {
    user,
    session,
    loading,
    localOnly: !isCloudEnabled,
    async signIn(email, password) {
      if (!supabase) return { error: null };
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      return { error: error?.message ?? null };
    },
    async signUp(email, password) {
      if (!supabase) return { error: null, needsConfirmation: false };
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) return { error: error.message, needsConfirmation: false };
      // If session is null, Supabase requires email confirmation before sign-in.
      return { error: null, needsConfirmation: !data.session };
    },
    async signOut() {
      if (supabase) await supabase.auth.signOut();
    },
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
