import "./src/main.css";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import * as Notifications from "expo-notifications";
import * as SplashScreen from "expo-splash-screen";

import { toastConfig } from "@/config/toast";
import AuthGate from "@/navigation/AuthGate";

// Cho phép hiển thị notification khi app đang foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Giữ splash screen cho tới khi AuthGate quyết định xong auth
SplashScreen.preventAutoHideAsync().catch(() => {
  /* ignore */
});

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthGate />
      <Toast config={toastConfig} topOffset={60} />
    </SafeAreaProvider>
  );
}
