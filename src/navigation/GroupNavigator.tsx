import React from "react";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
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

/* ================= MATERIAL FAB TAB ================= */

function FabButton({ children, onPress }: any) {
  return (
    <TouchableOpacity
      style={styles.fabWrapper}
      onPress={onPress}
      style={styles.materialFabWrapper}
    >
      <View style={styles.fab}>{children}</View>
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
      style={{ marginRight: 15 }}
      onPress={() => navigation.navigate("Settings")}
    >
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{initials}</Text>
      </View>
    </TouchableOpacity>
  );
}

/* ================= MAIN NAV ================= */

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
        headerShown: true,
        headerTitle: "FairBro",
        headerRight: () => <AvatarBadge />,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.label,
      }}
    >

      {/* Hóa đơn (Expenses) */}
      <Tab.Screen
        name="GroupsTab"
        component={GroupsStackNavigator}
        options={{
          tabBarLabel: "Nhóm",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="people-outline"
              size={size}
              color={focused ? PRIMARY : INACTIVE}
            />
          ),
        }}
      />

      {/* Số dư (Balance) */}
      <Tab.Screen
        name="Balance"
        component={BalanceScreen}
        options={{
          tabBarLabel: "Số dư",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="wallet-outline"
              size={size}
              color={focused ? PRIMARY : INACTIVE}
            />
          ),
        }}
      />

      {/* ===== FAB ===== */}
      <Tab.Screen
        name="CreateGroup"
        component={CreateGroupScreen}
        options={{
          tabBarLabel: "",
          tabBarIcon: () => <Ionicons name="add" size={32} color="#fff" />,
          tabBarButton: (props) => <FabButton {...props} />,
        }}
      />

      {/* Ảnh (Photos) */}
      <Tab.Screen
        name="Photos"
        component={GroupDetailScreen}
        options={{
          tabBarLabel: "Hóa đơn",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="receipt-outline"
              size={size}
              color={focused ? PRIMARY : INACTIVE}
            />
          ),
        }}
      />

      {/* Cài đặt (Settings) - From testdev */}
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: "Cài đặt",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="settings-outline"
              size={size}
              color={focused ? PRIMARY : INACTIVE}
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
  tabBar: {
    height: 64,
    backgroundColor: "#fff",
    elevation: 8,
  },
  label: {
    fontSize: 12,
    marginBottom: 6,
  },
  fabWrapper: {
    top: -28,
    justifyContent: "center",
    alignItems: "center",
    flex: 1,
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    elevation: 6,
  },
  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontSize: 12,
    fontWeight: "700",
  },
});
