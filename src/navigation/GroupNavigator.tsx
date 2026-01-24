import React from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation, getFocusedRouteNameFromRoute } from "@react-navigation/native";
import { useColorScheme } from "nativewind";
import { useAuthStore } from "@/services/store/auth.store";
import { useLanguageStore } from "@/services/store/language.store"; 

import GroupsStackNavigator from "./GroupsStackNavigator";
import SettingsScreen from "@/components/screens/SettingsScreen";
import { CreateGroupScreen } from "@/components/screens/CreateGroupScreen";
import { DebtDetailScreen } from "@/components/screens/DebtDetailScreen";
import BalanceScreen from "@/components/screens/BalanceScreen";
import GlobalReceiptsScreen from "@/components/screens/GlobalReceiptsScreen";

const Tab = createBottomTabNavigator();

const PRIMARY = "#3B82F6";
const INACTIVE_LIGHT = "#94A3B8";
const INACTIVE_DARK = "#64748B";

/* ================= MATERIAL FAB TAB ================= */

function MaterialFabButton({ onPress }: any) {
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={onPress}
      style={styles.materialFabWrapper}
    >
      <View style={styles.fab}>
        <View style={styles.plusH} />
        <View style={styles.plusV} />
      </View>
    </TouchableOpacity>
  );
}

/* ================= AVATAR ================= */

function AvatarBadge() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  const { colorScheme } = useColorScheme();
  
  if (!user || user.id === "guest") return null;

  const initials = (user.name || "")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const bgColor = colorScheme === 'dark' ? "#334155" : "#E0E7FF"; // slate-700 : indigo-100
  const textColor = colorScheme === 'dark' ? "#E2E8F0" : "#3730A3"; // slate-200 : indigo-800

  return (
    <TouchableOpacity
      style={{ marginRight: 15 }}
      onPress={() => navigation.navigate("Settings")}
    >
      <View style={[styles.avatar, { backgroundColor: bgColor }]}>
        <Text style={[styles.avatarText, { color: textColor }]}>{initials}</Text>
      </View>
    </TouchableOpacity>
  );
}

/* ================= MAIN NAV ================= */

import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function GroupNavigator() {
  const { colorScheme } = useColorScheme();
  const t = useLanguageStore((s) => s.t);
  const insets = useSafeAreaInsets();
  
  const isDark = colorScheme === "dark";
  // Dark mode contrast: Main bg is slate-900 (#0F172A), so Header/Tabs should be slightly lighter/different
  // Using slate-950 for background is another option, but here let's make the bars slate-800 (#1E293B)
  const bgColor = isDark ? "#1E293B" : "#ffffff"; // slate-800 : white
  const textColor = isDark ? "#F8FAFC" : "#0F172A"; // slate-50 : slate-900
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;
  const borderColor = isDark ? "#334155" : "#F1F5F9"; // slate-700 : slate-100

  return (
    <Tab.Navigator
      screenOptions={{
        headerTitle: "FairBro",
        headerStyle: {
          backgroundColor: bgColor,
          shadowColor: "transparent",
          elevation: 0,
          borderBottomWidth: 1,
          borderBottomColor: borderColor,
        },
        headerTitleStyle: {
           color: textColor,
           fontWeight: "bold",
           fontSize: 18
        },
        headerRight: () => <AvatarBadge />,
        tabBarStyle: {
            backgroundColor: bgColor,
            borderTopColor: borderColor,
            borderTopWidth: 1,
            height: 60 + insets.bottom, // Dynamic height
            paddingBottom: insets.bottom > 0 ? insets.bottom : 10, // Safe area padding
            paddingTop: 10,
        },
        tabBarLabelStyle: styles.label,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: inactiveColor,
      }}
    >
      <Tab.Screen
        name="GroupsTab"
        component={GroupsStackNavigator}
        options={({ route }) => {
           const routeName = getFocusedRouteNameFromRoute(route) ?? "GroupList";
           // Hide tab bar if we are on GroupDetail, AddExpense, or any other detail screen
           if (["GroupDetail", "AddExpense", "DebtDetail"].includes(routeName)) {
             return {
               headerShown: false,
               tabBarStyle: { display: "none" },
             };
           }
           // Default tab bar style for GroupList
           return {
            headerShown: false,
            // Revert to original tabBarStyle logic if needed, or just copy the style object from below
            tabBarLabel: t.groups.title || "Groups",
            tabBarIcon: ({ focused, color }) => (
                <Ionicons
                name={focused ? "people" : "people-outline"}
                size={24}
                color={color}
                />
            ),
           };
        }}
      />

      <Tab.Screen
        name="Balance"
        component={BalanceScreen}
        options={{
          headerShown: true,
          tabBarLabel: t.navigation.balance,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? "wallet" : "wallet-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* FAB ở giữa */}
      <Tab.Screen
        name="CreateGroup"
        component={CreateGroupScreen}
        options={{
          tabBarLabel: "",
          tabBarButton: (props) => <MaterialFabButton {...props} />,
        }}
      />

      <Tab.Screen
        name="Expenses"
        component={GlobalReceiptsScreen}
        options={{
          headerShown: false,
          tabBarLabel: t.gallery?.title || "Kho ảnh",
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? "images" : "images-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: t.navigation.settings,
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? "settings" : "settings-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tab.Navigator>
  );
}

/* ================= STYLES ================= */

const styles = StyleSheet.create({
  // tabBar style handled dynamically in component

  label: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 6,
  },

  materialFabWrapper: {
    position: 'absolute',
    top: -25, // Adjusted for new tab bar height
    alignSelf: 'center',
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },

  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: PRIMARY,
    justifyContent: "center",
    alignItems: "center",
    elevation: 8,
    shadowColor: PRIMARY,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },

  plusH: {
    position: "absolute",
    width: 24,
    height: 3,
    backgroundColor: "#fff",
    borderRadius: 2,
  },

  plusV: {
    position: "absolute",
    width: 3,
    height: 24,
    backgroundColor: "#fff",
    borderRadius: 2,
  },

  avatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontSize: 12,
    fontWeight: "700",
  },
});