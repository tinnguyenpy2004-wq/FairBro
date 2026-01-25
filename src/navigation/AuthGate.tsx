import { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { useAuthStore } from "@/services/store/auth.store";
import AppNavigator from "./AppNavigator";

export default function AuthGate() {
  const { token, loginAsGuest, isLoading } = useAuthStore();

  useEffect(() => {
    if (!token && !isLoading) {
      loginAsGuest();
    }
  }, [token, isLoading]);

  if (!token) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return <AppNavigator />;
}
