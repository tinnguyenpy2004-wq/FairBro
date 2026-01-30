import "./src/main.css";
import { StatusBar } from "expo-status-bar";
import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";
import * as SplashScreen from "expo-splash-screen";

import { toastConfig } from "@/config/toast";
import AuthGate from "@/navigation/AuthGate";

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthGate />
      <Toast config={toastConfig} topOffset={60} />
    </SafeAreaProvider>
  );
}
