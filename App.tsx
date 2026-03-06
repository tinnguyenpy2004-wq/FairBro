import "./src/main.css";
import React from "react";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import * as Notifications from "expo-notifications";
import * as SplashScreen from "expo-splash-screen";

import { toastConfig } from "@/config/toast";
import AuthGate from "@/navigation/AuthGate";
// import Purchases, { LOG_LEVEL } from "react-native-purchases";
import { Platform } from "react-native";
import { useColorScheme } from "nativewind";
import { useThemeStore } from "@/services/store/theme.store";

// Controller to sync NativeWind colorScheme with AsyncStorage
function ThemeController() {
  const { setColorScheme } = useColorScheme();
  const persistedTheme = useThemeStore(s => s.theme);
  
  React.useEffect(() => {
    if (setColorScheme && persistedTheme) {
      setColorScheme(persistedTheme);
    }
  }, [persistedTheme, setColorScheme]);
  
  return null;
}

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
  React.useEffect(() => {
    // // Để xem log chi tiết lúc dev (khi lên production có thể tắt đi)
    // Purchases.setLogLevel(LOG_LEVEL.DEBUG);

    // if (Platform.OS === 'android') {
    //   // Dùng key Test Store bạn cung cấp
    //   Purchases.configure({ apiKey: "test_APDHDqQMKkmmaUhovCFGjAsyRKK" });
    // }
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeController />
        <StatusBar style="auto" />
        <AuthGate />
        <Toast config={toastConfig} topOffset={60} />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
