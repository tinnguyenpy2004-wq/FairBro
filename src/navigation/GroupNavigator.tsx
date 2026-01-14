import React from "react";
import { View, TouchableOpacity, Platform, Text, StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";
import { useLanguageStore } from "@/services/store/language.store";

import GroupsStackNavigator from "./GroupsStackNavigator";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
// import AddExpenseScreen from "@/components/screens/AddExpenseScreen"; // Replaced by CreateGroupScreen
import BalanceScreen from "@/components/screens/BalanceScreen";
import SettingsScreen from "@/components/screens/SettingsScreen";
import { CreateGroupScreen } from "@/components/screens/CreateGroupScreen";

const Tab = createBottomTabNavigator();

const COLORS = {
  light: {
    primary: "#3B82F6",
    inactive: "#94A3B8",
    background: "#FFFFFF",
    border: "#E5E7EB",
    color: "#0F172A", // Slate 900
  },
  dark: {
    primary: "#3B82F6",
    inactive: "#94A3B8", // Changed to match light for consistency or keep white? Let's use simpler gray
    background: "#1E293B", // Slate 800
    border: "#334155",
    color: "#FFFFFF",
  }
};

/* ================= FAB ================= */

type FabButtonProps = {
  children: React.ReactNode;
  onPress?: (event?: any) => void;
  borderColor?: string;
};

function FabButton({ children, onPress, borderColor }: FabButtonProps) {
  return (
    <TouchableOpacity
      className="-top-6 justify-center items-center w-[60px]"
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View 
        className="w-[60px] h-[60px] rounded-full bg-blue-500 items-center justify-center border-4 shadow-sm"
        style={{ 
          borderColor: borderColor || '#fff',
          elevation: 5,
          shadowColor: "#3B82F6",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 5,
        }}
      >
        {children}
      </View>
    </TouchableOpacity>
  );
}

/* ================= AVATAR ================= */

function AvatarBadge() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  if (!user || user.id === "guest") return null;

  const initials = (user.name || "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <TouchableOpacity
      style={{ marginRight: 12 }}
      onPress={() => navigation.navigate("Settings")}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
    </TouchableOpacity>
  );
}

/* ================= NAV ================= */

export default function GroupNavigator() {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const theme = colorScheme === 'dark' ? COLORS.dark : COLORS.light;
  const t = useLanguageStore((s) => s.t);
  
  // Calculate dynamic tab bar height and padding based on safe area
  const tabBarHeight = 60 + (Platform.OS === 'ios' ? insets.bottom : insets.bottom + 12);
  const paddingBottom = Platform.OS === 'ios' ? 0 : insets.bottom + 8;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true, // Enable header as per testdev
        headerTitle: "FairBro",
        headerRight: () => <AvatarBadge />,
        headerStyle: {
          backgroundColor: theme.background,
          elevation: 0, // Remove shadow on Android to look cleaner or keep it
          shadowOpacity: 0, // Remove shadow on iOS
          borderBottomWidth: 0.5,
          borderBottomColor: theme.border,
        },
        headerTintColor: theme.color, // We need to add 'color' to COLORS or use a hardcoded value based on scheme
        tabBarStyle: {
            height: tabBarHeight,
            paddingBottom: paddingBottom,
            backgroundColor: theme.background,
            borderTopWidth: 0.5,
            borderTopColor: theme.border,
            elevation: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -2 },
            shadowOpacity: 0.1,
            shadowRadius: 4,
            paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          marginBottom: 4,
          color: theme.inactive,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.inactive,
      }}
    >

      {/* Hóa đơn (Expenses) */}
      <Tab.Screen
        name="GroupsTab"
        component={GroupsStackNavigator}
        options={{
          tabBarLabel: t.navigation.expenses,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="receipt-outline"
              size={size}
              color={focused ? theme.primary : theme.inactive}
            />
          ),
        }}
      />

      {/* Số dư (Balance) */}
      <Tab.Screen
        name="Balance"
        component={BalanceScreen}
        options={{
          tabBarLabel: t.navigation.balance,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="wallet-outline"
              size={size}
              color={focused ? theme.primary : theme.inactive}
            />
          ),
        }}
      />

      {/* ===== FAB ===== Creation via CreateGroupScreen */}
      <Tab.Screen
        name="CreateGroup"
        component={CreateGroupScreen}
        options={{
          tabBarLabel: "",
          // Empty icon to not mess up spacing, button is rendered by tabBarButton
          tabBarIcon: () => null,
          tabBarButton: (props) => <FabButton {...props} borderColor={theme.background}><Ionicons name="add" size={32} color="#fff" /></FabButton>,
        }}
      />

      {/* Ảnh (Photos) */}
      <Tab.Screen
        name="Photos"
        component={GroupDetailScreen}
        options={{
          tabBarLabel: t.navigation.photos,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="images-outline"
              size={size}
              color={focused ? theme.primary : theme.inactive}
            />
          ),
        }}
      />

      {/* Cài đặt (Settings) - From testdev */}
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: t.navigation.settings,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="settings-outline"
              size={size}
              color={focused ? theme.primary : theme.inactive}
            />
          ),
        }}
      />

    </Tab.Navigator>
  );
}

/* ================= STYLES ================= */
// Keeping only necessary styles that are not easily handled by inline/nativewind dynamic logic
const styles = StyleSheet.create({
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    color: "#1E40AF",
    fontWeight: "700",
  },
});
