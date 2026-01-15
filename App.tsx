import "./src/main.css";
import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import React, { useEffect } from "react";
import AppNavigator from "@/navigation/AppNavigator";
import { useAuth } from "@/viewmodels/useAuth";

export default function App() {
  const { isAuthenticated, loginAsGuest } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      loginAsGuest();
    }
  }, [isAuthenticated]);

  return <AppNavigator />;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
});
