import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { User } from "@/domain/models/User";
import { loginApi, guestLoginApi } from "@/services/api/auth.api";
import { TokenManager } from "@/services/api/token.manager";

type AuthState = {
  user?: User;
  token?: string;
  isLoading: boolean;

  login: (email: string, password: string) => Promise<void>;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  // Add an initializer if needed, but for now just fix the circular dep
  restoreSession: () => Promise<void>;
};

export const useAuthStore = create<AuthState>((set, get) => ({
  user: undefined,
  token: undefined,
  isLoading: false,

  login: async (email, password) => {
    if (get().isLoading) return;

    set({ isLoading: true });
    try {
      const data = await loginApi(email, password);
      
      const accessToken = data.token?.access_token;
      
      if (accessToken) {
        await AsyncStorage.setItem("token", accessToken);
        TokenManager.setToken(accessToken);
        set({ token: accessToken });
      }

      set({ 
        user: {
            id: data.user_id ||(data as any).id, 
            name: data.full_name, 
            email: data.email,
            isGuest: data.is_guest,
            avatar: data.avatar_url
        } 
      });
    } finally {
      set({ isLoading: false });
    }
  },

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
      TokenManager.setToken(data.token);

      set({
        user: {
          id: data.user_id, 
          name: data.full_name,
          isGuest: true,
          avatar: null
        },
        token: data.token,
      });

      console.log("✅ STORE SET USER DONE");
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    await AsyncStorage.removeItem("token");
    TokenManager.setToken(null);
    set({ user: undefined, token: undefined });
  },

  restoreSession: async () => {
     // Helper to restore session on app launch
     try {
       const token = await AsyncStorage.getItem("token");
       if (token) {
         TokenManager.setToken(token);
         set({ token });
         // Ideally fetch user profile here too
       }
     } catch (e) {
       console.error("Failed to restore session", e);
     }
  }
}));
