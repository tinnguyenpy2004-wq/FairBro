// src/services/store/auth.store.ts
import { create } from "zustand";
import { User } from "@/domain/models/User";
import { loginApi } from "@/services/api/auth.api";

type AuthState = {
  user?: User;
  token?: string;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: undefined,
  token: undefined,
  isLoading: false,

  login: async (email, password) => {
    set({ isLoading: true });

    const res = await loginApi(email, password); // ✅ res đúng type

    const user: User = {
      id: res.user_id,
      name: res.full_name,
      email: res.email,
      avatar: res.avatar_url,
      isGuest: res.is_guest,
    };

    set({
      user,
      token: res.token.access_token,
      isLoading: false,
    });
  },

  loginAsGuest: () =>
    set({
      user: { id: "guest", name: "Guest", isGuest: true },
      token: undefined,
    }),

  logout: () =>
    set({
      user: undefined,
      token: undefined,
    }),
}));
