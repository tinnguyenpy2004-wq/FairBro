import React, { useState } from "react";
import SettingsTemplate from "@/components/templates/SettingsTemplate";
import { useAuthStore } from "@/services/store/auth.store";
import { useNavigation } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useLanguageStore } from "@/services/store/language.store";

export default function SettingsScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const loginAsGuest = useAuthStore((s) => s.loginAsGuest);
  const [notifications, setNotifications] = useState(true);
  const navigation = useNavigation<any>();
  const { colorScheme, toggleColorScheme } = useColorScheme();
  
  const language = useLanguageStore((s) => s.language);
  const setLanguage = useLanguageStore((s) => s.setLanguage);
  const t = useLanguageStore((s) => s.t);

  return (
    <SettingsTemplate
      name={user?.name}
      email={user?.email}
      onSignInEmail={() => navigation.getParent()?.navigate("Auth")}
      onContinueAsGuest={() => {
        loginAsGuest();
        navigation.replace("Main");
      }}
      onToggleNotifications={(v) => setNotifications(v)}
      notificationsEnabled={notifications}
      onLogout={() => {
        logout();
        navigation.getParent()?.navigate("Auth");
      }}
      colorScheme={colorScheme}
      onToggleTheme={toggleColorScheme}
      language={language}
      onSelectLanguage={setLanguage}
      t={t}
    />
  );
}
