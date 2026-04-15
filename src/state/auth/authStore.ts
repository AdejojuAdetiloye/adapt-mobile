import { create } from "zustand";

import { api } from "../../utils/api";
import { saveToken } from "./storage";

export type AuthState = {
  token: string | null;
  user: { id?: string; email?: string; name?: string; role?: string } | null;
  setToken: (token: string | null) => void;
  setUser: (user: AuthState["user"]) => void;
  signOut: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  token: null,
  user: null,
  setToken: (token) => {
    set({ token });
    api.setToken(token);
    void saveToken(token);
  },
  setUser: (user) => set({ user }),
  signOut: () => {
    set({ token: null, user: null });
    api.setToken(null);
    void saveToken(null);
  },
}));

