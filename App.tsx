import "./src/main.css";
import { StatusBar } from "expo-status-bar";
import React from "react";
import AppNavigator from "@/navigation/AppNavigator";
import Toast from "react-native-toast-message";
import { toastConfig } from "@/config/toast";

export default function App() {
  return (
    <>
      <StatusBar style="auto" />
      <AppNavigator />
      <Toast config={toastConfig} topOffset={60} />
    </>
  );
}
