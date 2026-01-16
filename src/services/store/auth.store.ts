import { create } from "zustand";
import { User } from "@/domain/models/User";
import { loginApi } from "@/services/api/loginApi";

type AuthState = {
  user?: User;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => void;
  loginWithGoogle: () => void; // vẫn mock
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set) => ({
  user: undefined,
  isLoading: false,

  login: async (email, password) => {
    try {
      set({ isLoading: true });

      const user = await loginApi(email, password);

      set({ user });
    } catch (err) {
      throw err; // để screen show toast / alert
    } finally {
      set({ isLoading: false });
    }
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
