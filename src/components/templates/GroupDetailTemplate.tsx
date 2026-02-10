import React from "react";
import { View, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import { Header } from "../molecules/Header/Header";
import { BottomNavbar } from "../organisms/BottomNavbar/BottomNavbar";
import type { TabType } from "../../services/api/group.api";
import { useLanguageStore } from "@/services/store/language.store";

interface GroupDetailTemplateProps {
  title: string;
  children: React.ReactNode;
  tab: TabType;
  onTabChange: (tab: TabType) => void;
  onBack: () => void;
  rightIcon?: string;
  onRightPress?: () => void;
}

export function GroupDetailTemplate({
  title,
  children,
  tab,
  onTabChange,
  onBack,
  rightIcon,
  onRightPress
}: GroupDetailTemplateProps) {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme(); // NativeWind hook or RN hook if you use it globally
  // Assuming NativeWind is used or RN appearance
  // If useColorScheme is from 'nativewind' imported in other files, let's verify imports first.
  // Previous files used: import { useColorScheme } from "nativewind";
  const isDark = colorScheme === 'dark';

  const t = useLanguageStore((s) => s.t);

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom, backgroundColor: isDark ? "#020617" : "#F8FAFC" }]}>
      <View style={{ paddingTop: insets.top, backgroundColor: isDark ? "#1D2A3A" : "#FFFFFF" }}>
        <Header 
          title={title} 
          onBack={onBack} 
          subTitle={t.group_detail.title} 
          rightIcon={rightIcon}
          onRightPress={onRightPress}
        />
      </View>

      <View style={styles.content}>{children}</View>

      <BottomNavbar active={tab} onChange={onTabChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#020617" },
  content: { flex: 1 },
});
