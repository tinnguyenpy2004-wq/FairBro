import { useEffect, useRef } from "react";
import { View, ActivityIndicator, Platform } from "react-native";
import { useAuthStore } from "@/services/store/auth.store";
import AppNavigator from "./AppNavigator";
import { connectSSE, disconnectSSE, registerSSEHandler } from "@/services/sse";
import { handleEvent } from "@/services/sse/handler";
import { registerPushToken, setupNotificationChannels } from "@/utils/notification";
import * as Notifications from "expo-notifications";

export default function AuthGate() {
  const { token, isLoading, loginAsGuest } = useAuthStore();
  const subscriptionRef = useRef<Notifications.Subscription | null>(null); // Để cleanup listener an toàn

  // Effect 0: Setup notification + listener tap (chạy 1 lần)
  useEffect(() => {
    console.log("[AuthGate] Mount - Bắt đầu Effect 0 (Notification init)");

    const initNotifications = async () => {
      try {
        console.log("[NOTIF] Đang setup channels...");
        await setupNotificationChannels();
        console.log("[NOTIF] Channels setup thành công");

        console.log("[NOTIF] Đăng ký listener tap notification...");
        subscriptionRef.current = Notifications.addNotificationResponseReceivedListener(
          (response) => {
            const data = response.notification.request.content.data;
            console.log("[NOTIF] Người dùng tap notification:", data);

            if (data?.event_type === "new_transaction" && data?.transaction_id) {
              console.log("[NOTIF] Navigate to TransactionDetail:", data.transaction_id);
              // TODO: navigation.navigate("TransactionDetail", { id: data.transaction_id });
            }
          }
        );
        console.log("[NOTIF] Listener tap đã đăng ký");
      } catch (err) {
        console.error("[NOTIF] Lỗi khởi tạo notification:", err);
      }
    };

    initNotifications();

    // Cleanup khi unmount
    return () => {
      console.log("[AuthGate] Unmount - Cleanup Effect 0");
      if (subscriptionRef.current) {
        subscriptionRef.current.remove();
        subscriptionRef.current = null;
        console.log("[NOTIF] Listener tap đã remove");
      }
    };
  }, []); // Dependency rỗng - chạy 1 lần

  // Effect 1: Auto login guest
  useEffect(() => {
    console.log("[AuthGate] Effect 1 - Check auto login guest");
    if (token || isLoading) return;

    console.log("[AuthGate] Chạy loginAsGuest()");
    loginAsGuest(); // Nếu async → nên .catch(err => console.error("Login guest fail:", err));
  }, [token, isLoading, loginAsGuest]);

  // Effect 2: SSE + register push token
  useEffect(() => {
    if (!token || isLoading) return;

    console.log("[AuthGate] Effect 2 - Token có, bắt đầu SSE + push token");

    registerSSEHandler(handleEvent);
    console.log("[SSE] Handler đã register");

    connectSSE();
    console.log("[SSE] Connect SSE gọi");

    registerPushToken().catch(err => {
      console.warn("[PUSH] Register token fail:", err);
    });

    return () => {
      console.log("[AuthGate] Cleanup Effect 2 - Disconnect SSE");
      disconnectSSE();
    };
  }, [token]);

  console.log("[AuthGate] Render - isLoading:", isLoading, "token:", !!token);

  if (isLoading || !token) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  return <AppNavigator />;
}