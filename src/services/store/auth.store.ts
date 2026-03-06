import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { authApi } from "@/services/api/auth.api";
import { getMeApi } from "@/services/api/user.api";
import { TokenManager } from "@/services/api/token.manager";
import { AuthState } from "@/domain/models/AuthState";
import { getDeviceId } from "@/utils/device";
import { useGroupStore } from "./group.store";
import { useUserStore } from "./user.store";
import { Platform } from "react-native";
import { registerPushToken } from "@/utils/notification";
import { resetDeviceId } from "@/utils/device";
// import Purchases from "react-native-purchases";
export const useAuthStore = create<AuthState>((set, get) => ({
  user: undefined,
  token: undefined,
  isLoading: false,
  isAuthenticated: false, // Default false

  login: async (email, pass) => {
    console.warn("Login with password not implemented yet. Use Magic Link.");
    throw new Error("Tính năng đang phát triển. Vui lòng dùng Magic Link.");
  },

  setAuth: async (token: string, user: any) => {
    await TokenManager.setToken(token);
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
      const refreshToken = data.refresh_token;

      if (accessToken) {
        await TokenManager.setToken(accessToken, refreshToken);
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
            isGuest: data.user.is_guest,
            subscription_tier: data.user.subscription_tier,
            pro_active: data.user.pro_active,
            pro_expiry_time: data.user.pro_expiry_time,
            groups_created_count: data.user.groups_created_count,
            groups_remaining: data.user.groups_remaining,
          },
        });
        
        // Map RevenueCat User
        // if (data.user.id) {
        //   Purchases.logIn(data.user.id).catch(console.error);
        // }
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
            isGuest: flatData.is_guest,
            subscription_tier: flatData.subscription_tier,
            pro_active: flatData.pro_active,
            pro_expiry_time: flatData.pro_expiry_time,
            groups_created_count: flatData.groups_created_count,
            groups_remaining: flatData.groups_remaining,
          }
        });
        
        // Map RevenueCat User
        // if (flatData.user_id) {
        //   Purchases.logIn(flatData.user_id).catch(console.error);
        // }
      }
      // CASE 3: Only Token returned -> Decode JWT or fetch Me
      else {
        try {
          // Option A: Just fetch profile immediately
          const userProfile = await getMeApi();
          set({ user: userProfile });
          
          // if (userProfile.id) {
          //    Purchases.logIn(userProfile.id).catch(console.error);
          // }
        } catch (err) {
          console.error("🔥 [AuthStore] Failed to fetch profile after exchange:", err);
        }
      }
    } finally {
      set({ isLoading: false });
    }
  },

  loginAsGuest: async () => {
    if (get().isLoading) return;

    set({ isLoading: true });

    try {
      const deviceId = await getDeviceId();

      const payload = {
        full_name: "Guest",
        device_id: deviceId,
      };

      const data = await authApi.guestLoginApi(payload);

      // Save both access token and refresh token if available
      await TokenManager.setToken(data.token, (data as any).refresh_token || null);

      console.log("🔥 [AuthStore] Guest Login:", data); // DEBUG

      set({
        user: {
          id: data.user_id,
          name: data.full_name,
          isGuest: true,
          avatar: null,
          subscription_tier: data.subscription_tier || "standard",
          pro_active: data.pro_active || false,
          pro_expiry_time: data.pro_expiry_time || null,
          groups_created_count: data.groups_created_count || 0,
          groups_remaining: data.groups_remaining || 0,
        },
        token: data.token,
      });
      // Purchases.logIn(data.user_id).catch(console.error);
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

    // try {
    //   await Purchases.logOut();
    // } catch (error) {
    //    console.log("ℹ️ [AuthStore] RevenueCat Logout warning:", error);
    // }

    // 3. Clear memory state & Reset other stores
    await TokenManager.clear();
    // Removed resetDeviceId() because backend now properly handles device session invalidation.

    // Clear Group Store data to prevent stale data
    useGroupStore.getState().clearGroups();
    useUserStore.getState().clearUser();

    set({ user: undefined, token: undefined, isLoading: false });
  },

  restoreSession: async () => {
    try {
      const token = await TokenManager.getToken();

      if (!token) {
        // No token at all — try re-login as guest with same device_id  
        console.log("[AuthStore] No token found, re-authenticating as guest...");
        await get().loginAsGuest();
        return;
      }

      set({ token });

      const user = await getMeApi();
      set({ user });
      // if (user.id) {
      //   Purchases.logIn(user.id).catch(console.error);
      // }

    } catch (err: any) {
      if (err?.response?.status === 401) {
        console.log("Token expired → re-login as guest with same device_id");
        // Don't call logout() here — it would clear group store unnecessarily
        // Just clear the stale tokens and re-auth
        await TokenManager.clear();
        set({ token: undefined, user: undefined });
        await get().loginAsGuest();
      } else {
        console.warn("Restore failed:", err);
      }
    }
  },

  refreshProfile: async () => {
    try {
      const user = await getMeApi();
      set({ user });
    } catch (err: any) {
      console.warn("Refresh profile failed:", err);
    }
  },
}));

