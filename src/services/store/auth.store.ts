import { create } from "zustand";
import { loginApi } from "@/services/api/auth.api";
import { User } from "@/domain/models/User";

type AuthState = {
  user?: User;

  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: undefined,

  login: async (email, password) => {
    const user = await loginApi(email, password);
    set({ user });
  },

  loginAsGuest: () =>
    set({
      user: {
        id: "guest",
        name: "Guest",
      },
    }),

  logout: () => set({ user: undefined }),
}));
