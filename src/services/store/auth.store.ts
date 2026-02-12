import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { guestLoginApi, authApi } from "@/services/api/auth.api";
import { getMeApi } from "@/services/api/user.api";
import { TokenManager } from "@/services/api/token.manager";
import { AuthState } from "@/domain/models/AuthState";
import { getDeviceId } from "@/utils/device";
import { useGroupStore } from "./group.store";
import { useUserStore } from "./user.store";
import { Platform } from "react-native";
import { registerPushToken } from "@/utils/notification";

export const useAuthStore = create<AuthState>((set, get) => ({
  user: undefined,
  token: undefined,
  isLoading: false,
  isAuthenticated: false, // Default false

  login: async (email, pass) => {
      console.warn("Login with password not implemented yet. Use Magic Link.");
      throw new Error("Tính năng đang phát triển. Vui lòng dùng Magic Link.");
  },

  setAuth: (token: string, user: any) => {
    TokenManager.setToken(token);
    set({ token, user, isLoading: false });
  },

  loginWithMagicToken: async (token: string) => {
    if (get().isLoading) return;
    set({ isLoading: true });

    try {
      const deviceId = await getDeviceId();
      const pushToken = await registerPushToken();

      const payload = {
        token,
        device_id: deviceId,
        device_uuid: deviceId,
        expo_push_token: pushToken || "none", // Gửi "none" nếu chưa cấp quyền
        platform: Platform.OS,
      };

      const data = await authApi.exchangeToken(payload);

      const accessToken = data.access_token;

      if (accessToken) {
        await AsyncStorage.setItem("token", accessToken);
        TokenManager.setToken(accessToken);
        set({ token: accessToken });
      }

      // CASE 1: Response has user object (Nested)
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
      // CASE 2: Response has user_id at root (Flattened)
      else if ((data as any).user_id) {
        const flatData = data as any;
        set({
          user: {
            id: flatData.user_id,
            name: flatData.full_name,
            email: flatData.email,
            avatar: flatData.avatar_url,
          }
        });
      }
      // CASE 3: Only Token returned -> Decode JWT or fetch Me
      else {
        try {
          // Option A: Just fetch profile immediately
          const userProfile = await getMeApi();
          set({ user: userProfile });
        } catch (err) {
          console.error("🔥 [AuthStore] Failed to fetch profile after exchange:", err);
        }
      }
    } finally {
      set({ isLoading: false });
    }
  },

  loginAsGuest: async () => {
    if (get().isLoading || get().token) return;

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

      console.log("🔥 [AuthStore] Guest Login:", data); // DEBUG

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
    // 1. Fire API call but don't await indefinitely (Best effort)
    try {
      await authApi.logout();
    } catch (error) {
      console.log("ℹ️ [AuthStore] Logout API warning:", error);
    }

    // 2. Always cleanup local state
    try {
      await AsyncStorage.removeItem("token");
    } catch (e) {
      console.error("Failed to remove token", e);
    }

    // 3. Clear memory state & Reset other stores
    TokenManager.setToken(null);

    // Clear Group Store data to prevent stale data
    useGroupStore.getState().clearGroups();
    useUserStore.getState().clearUser();

    set({ user: undefined, token: undefined, isLoading: false });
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
          console.log("🔥 [AuthStore] Restore User:", JSON.stringify(user, null, 2)); // DEBUG
          set({ user });
        } catch (err: any) {
          // console.error("Failed to fetch user profile", err); // Muted to avoid RedBox
          // NEW: If token is invalid (401), we must clear it so the app can fallback to Guest Login
          if (err?.response?.status === 401 || err?.status === 401) {
            console.log("ℹ️ [AuthStore] Token expired (401). Switch to Guest...");
            await get().logout();
            await get().loginAsGuest();
          } else {
            console.warn("[AuthStore] Restore session failed:", err);
          }
        }
      }
    } catch (e) {
      console.log("Failed to restore session (storage empty)", e);
    }
  },
}));
