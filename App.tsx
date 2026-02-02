import "./src/main.css";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import * as Notifications from "expo-notifications";

import { toastConfig } from "@/config/toast";
import AuthGate from "@/navigation/AuthGate";
import { setupNotificationChannels } from "@/utils/notification";

// ✅ BẮT BUỘC: cho phép hiện notification khi foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true, // 👈 thêm
    shouldShowList: true,   // 👈 thêm
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
})

export default function App() {
  useEffect(() => {
    setupNotificationChannels(); // 👈 tạo channel Android 1 lần
  }, []);

  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthGate />
      <Toast config={toastConfig} topOffset={60} />
    </SafeAreaProvider>
  );
}
