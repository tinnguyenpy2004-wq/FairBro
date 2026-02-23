import { useEffect, useRef } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as SplashScreen from "expo-splash-screen";

import { useAuthStore } from "@/services/store/auth.store";
import AppNavigator from "./AppNavigator";
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";

import {
  connectSSE,
  disconnectSSE,
  registerSSEHandler,
} from "@/services/sse";
import { handleEvent } from "@/services/sse/handler";
import {
  registerPushToken,
  setupNotificationChannels,
} from "@/utils/notification";
import { authApi } from "@/services/api/auth.api";
import { getMeApi } from "@/services/api/user.api";
import { getDeviceId } from "@/utils/device";

export default function AuthGate() {
  const { token, isLoading, restoreSession, loginAsGuest } = useAuthStore();
  const subscriptionRef = useRef<Notifications.Subscription | null>(null);

  /**
   * Effect 0: Restore session → fallback guest
   */
  useEffect(() => {
    const initAuth = async () => {
      try {
        await restoreSession();
        const currentToken = useAuthStore.getState().token;
        if (!currentToken) {
          await loginAsGuest();
        }
      } catch (err) {
        console.warn("[AuthGate] Restore session fail → login guest", err);
        await loginAsGuest();
      }
    };

    initAuth();
  }, [restoreSession, loginAsGuest]);

  /**
   * Effect 1: Setup notification + tap listener
   */
  useEffect(() => {
    const initNotifications = async () => {
      try {
        await setupNotificationChannels();

        subscriptionRef.current =
          Notifications.addNotificationResponseReceivedListener((response) => {
            const data = response.notification.request.content.data;
            console.log("[NOTIF] Tapped Notification Data:", data);

            if (
              data?.event_type === "new_transaction" &&
              data?.transaction_id
            ) {
              console.log(
                "[NOTIF] Tap transaction:",
                data.transaction_id
              );
              // TODO: navigation later
            }
          });

        Notifications.addNotificationReceivedListener((notification) => {
          console.log("[NOTIF] Received Notification in JS:", notification);
        });
      } catch (err) {
        console.error("[NOTIF] Init fail:", err);
      }
    };

    initNotifications();

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
      }
    };
  }, []);

  /**
   * Effect 2: SSE + push token (khi có token)
   */
  useEffect(() => {
    if (!token) {
      disconnectSSE();
      return;
    }

    const syncPushAndSSE = async () => {
      try {
        // 1️⃣ Verify token trước
        await getMeApi();

        // 2️⃣ Register SSE handler
        registerSSEHandler(handleEvent);

        // 3️⃣ Register & Sync Push Token
        const pushToken = await registerPushToken();

        if (pushToken) {
          console.log("📤 Syncing push token to server...");

          await authApi.updatePushToken({
            expo_push_token: pushToken,
            device_id: await getDeviceId(),
            platform: Platform.OS,
          });

          console.log("✅ Push token synced to server");
        }

        // 4️⃣ Connect SSE sau cùng
        connectSSE();

        console.log("✅ SSE connected");
      } catch (err) {
        console.warn("❌ Sync push/SSE fail:", err);
      }
    };

    syncPushAndSSE();

    return () => {
      disconnectSSE();
    };
  }, [token]);
  /**
   * Effect 3: Hide Splash Screen when ready
   */
  useEffect(() => {
    if (!isLoading && token) {
      SplashScreen.hideAsync().catch((err) => {
        console.warn("[SPLASH] Hide fail:", err);
      });
    }
  }, [isLoading, token]);

  /**
   * UI
   */
  if (isLoading || !token) {
    return <LoadingScreen />;
  }

  return <AppNavigator />;
}
