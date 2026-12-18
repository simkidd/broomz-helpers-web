import { create } from "zustand";
import type { AuthUser } from "@/lib/api/types";

export type AuthStatus = "loading" | "authenticated" | "anonymous";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: AuthUser | null;
  status: AuthStatus;
  setSession: (payload: {
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
  }) => void;
  setUser: (user: AuthUser) => void;
  setAnonymous: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  refreshToken: null,
  user: null,
  status: "loading",
  setSession: (payload) => set({ ...payload, status: "authenticated" }),
  setUser: (user) => set({ user, status: "authenticated" }),
  setAnonymous: () =>
    set({
      accessToken: null,
      refreshToken: null,
      user: null,
      status: "anonymous",
    }),
}));
