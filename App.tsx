import "./src/main.css";
import { StatusBar } from "expo-status-bar";
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import Toast from "react-native-toast-message";

import { toastConfig } from "@/config/toast";
import AuthGate from "@/navigation/AuthGate";

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="auto" />
      <AuthGate />
      <Toast config={toastConfig} topOffset={60} />
    </SafeAreaProvider>
  );
}
