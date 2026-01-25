import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { guestLoginApi, authApi } from "@/services/api/auth.api";
import { getMeApi } from "@/services/api/user.api";
import { TokenManager } from "@/services/api/token.manager";
import { AuthState } from "@/domain/models/AuthState";
import { getDeviceId } from "@/utils/device";
export const useAuthStore = create<AuthState>((set, get) => ({
  user: undefined,
  token: undefined,
  isLoading: false,

  loginWithMagicToken: async (token: string) => {
    if (get().isLoading) return;
    set({ isLoading: true });

    try {
      const deviceId = await getDeviceId();

      const payload = {
        token,
        device_id: deviceId,
      };

      const data = await authApi.exchangeToken(payload);

      const accessToken = data.access_token;

      if (accessToken) {
        await AsyncStorage.setItem("token", accessToken);
        TokenManager.setToken(accessToken);
        set({ token: accessToken });
      }

      if (data.user) {
        set({
          user: {
            id: data.user.id,
            name: data.user.full_name,
            email: data.user.email,
            avatar: data.user.avatar_url,
          },
        });
      }
    } finally {
      set({ isLoading: false });
    }
  },

  loginAsGuest: async () => {
    if (get().isLoading || get().token) return; // 🔥 FIX

    set({ isLoading: true });

    try {
      const deviceId = await getDeviceId();

      const payload = {
        full_name: "Guest",
        device_id: deviceId,
      };

      const data = await guestLoginApi(payload);

      await AsyncStorage.setItem("token", data.token);
      TokenManager.setToken(data.token);

      set({
        user: {
          id: data.user_id,
          name: data.full_name,
          isGuest: true,
          avatar: null,
        },
        token: data.token,
      });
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

        // 🔥 Restore User Profile
        try {
          const user = await getMeApi();
          set({ user });
        } catch (err) {
          console.error("Failed to fetch user profile", err);
        }
      }
    } catch (e) {
      console.error("Failed to restore session", e);
    }
  },
}));
