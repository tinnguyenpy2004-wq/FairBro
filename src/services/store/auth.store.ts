import { create } from "zustand";
import { User } from "@/domain/models/User";

type AuthState = {
  user?: User;

  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => void;
  loginWithGoogle: () => void; // ✅ mock GG
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: undefined,

  login: async (email, password) => {
    // MOCK LOGIN EMAIL
    set({
      user: {
        id: "email_001",
        name: email,
        email,
      },
    });
  },

  loginAsGuest: () =>
    set({
      user: {
        id: "guest",
        name: "Guest",
      },
    }),

  loginWithGoogle: () =>
    set({
      user: {
        id: "google_001",
        name: "Nguyen Van Google",
        email: "google.test@gmail.com",
      },
    }),

  logout: () => set({ user: undefined }),
}));
