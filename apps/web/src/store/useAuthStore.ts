import { create } from "zustand";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase";
import { leaveWorkspace } from "../lib/workspace";

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  /** True until the first getSession() resolves — routes wait on this so a
   *  signed-in reload never flashes the login page. */
  loading: boolean;

  signUp(email: string, password: string): Promise<void>;
  signIn(email: string, password: string): Promise<void>;
  signInWithOAuth(provider: "github" | "google"): Promise<void>;
  signOut(): Promise<void>;
  updateProfile(patch: Partial<Omit<Profile, "id">>): Promise<void>;
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data } = await supabase
    .from("profiles")
    .select("id, username, display_name, avatar_url")
    .eq("id", userId)
    .maybeSingle();
  return (data as Profile | null) ?? null;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  session: null,
  user: null,
  profile: null,
  loading: true,

  signUp: async (email, password) => {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
  },

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  },

  signInWithOAuth: async (provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) throw error;
  },

  signOut: async () => {
    await leaveWorkspace(); // saves while the session is still valid
    await supabase.auth.signOut();
    set({ session: null, user: null, profile: null });
  },

  updateProfile: async (patch) => {
    const user = get().user;
    if (!user) throw new Error("Not signed in");
    const { data, error } = await supabase
      .from("profiles")
      .update(patch)
      .eq("id", user.id)
      .select("id, username, display_name, avatar_url")
      .single();
    if (error) throw error;
    set({ profile: data as Profile });
  },
}));

/** Wire the store to Supabase's session lifecycle. Call once, from main.tsx. */
export function initAuth() {
  const sync = async (session: Session | null) => {
    useAuthStore.setState({
      session,
      user: session?.user ?? null,
      loading: false,
    });
    // The signup trigger may not have committed the row yet on the very first
    // SIGNED_IN event; a null profile is recoverable (ProfilePage refetches).
    useAuthStore.setState({
      profile: session?.user ? await fetchProfile(session.user.id) : null,
    });
  };

  supabase.auth.getSession().then(({ data }) => void sync(data.session));
  supabase.auth.onAuthStateChange((_event, session) => void sync(session));
}
