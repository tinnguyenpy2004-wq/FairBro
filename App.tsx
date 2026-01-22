import "./src/main.css";
import { StatusBar } from "expo-status-bar";
import React from "react";
import AppNavigator from "@/navigation/AppNavigator";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/config/toast";
import { useAuthStore } from "@/services/store/auth.store";

export default function App() {
  const restoreSession = useAuthStore((s) => s.restoreSession);

  React.useEffect(() => {
    restoreSession();
  }, []);

  return (
    <>
      <StatusBar style="auto" />
      <AppNavigator />
      <Toast config={toastConfig} topOffset={60} />
    </>
  );
}
