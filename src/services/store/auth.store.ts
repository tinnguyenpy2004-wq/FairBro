import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "@/domain/models/User";
import { loginApi } from "@/services/api/loginApi";
import { guestLoginApi } from "@/services/api/auth.api";

type AuthState = {
  user?: User;
  token?: string;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  loginWithGoogle: () => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: undefined,
  token: undefined,
  isLoading: false,

  login: async (email, password) => {
    if (get().isLoading) return;

    set({ isLoading: true });
    try {
      const user = await loginApi(email, password);
      set({ user });
    } finally {
      set({ isLoading: false });
    }
  },

  // ✅ FIX CHUẨN Ở ĐÂY
  loginAsGuest: async () => {
    if (get().isLoading) {
      console.log("⛔ loginAsGuest BLOCKED (already loading)");
      return;
    }

    console.log("🏪 STORE loginAsGuest START");
    set({ isLoading: true });

    try {
      const payload = {
        full_name: "Guest",
        device_id: "android",
      };

      console.log("📦 PAYLOAD:", payload);

      const data = await guestLoginApi(payload);

      console.log("📥 API RESPONSE:", data);

      await AsyncStorage.setItem("token", data.token);

      set({
        user: {
          user_id: data.user_id,
          full_name: data.full_name,
          is_guest: true,
        },
        token: data.token,
      });

      console.log("✅ STORE SET USER DONE");
    } finally {
      set({ isLoading: false });
    }
  },

  loginWithGoogle: () =>
    set({
      user: {
        user_id: "google_001",
        full_name: "Nguyen Van Google",
        email: "google.test@gmail.com",
      },
    }),

  logout: async () => {
    await AsyncStorage.removeItem("token");
    set({ user: undefined, token: undefined });
  },
}));
