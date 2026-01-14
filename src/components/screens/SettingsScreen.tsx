import React, { useState } from "react";
import SettingsTemplate from "@/components/templates/SettingsTemplate";
import { useAuthStore } from "@/services/store/auth.store";
import { useNavigation } from "@react-navigation/native";

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const loginAsGuest = useAuthStore((s) => s.loginAsGuest);
  const [notifications, setNotifications] = useState(true);
  const navigation = useNavigation<any>();

  return (
    <SettingsTemplate
      name={user?.name}
      email={user?.email}
      onSignInEmail={() => navigation.getParent()?.navigate("Auth")}
      onContinueAsGuest={() => {
        loginAsGuest(); // ✅ ĐÚNG
        navigation.replace("Main");
      }}
      onToggleNotifications={(v) => setNotifications(v)}
      notificationsEnabled={notifications}
      onLogout={() => {
        logout();
        navigation.getParent()?.navigate("Auth");
      }}
    />
  );
}
