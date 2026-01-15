import React from "react";
import {
  View,
  TouchableOpacity,
  StyleSheet,
  Text,
} from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";

import GroupsStackNavigator from "./GroupsStackNavigator";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
import SettingsScreen from "@/components/screens/SettingsScreen";
import { CreateGroupScreen } from "@/components/screens/CreateGroupScreen";
import { DebtDetailScreen } from "@/components/screens/DebtDetailScreen";
import BalanceScreen from "@/components/screens/BalanceScreen";

const Tab = createBottomTabNavigator();

const PRIMARY = "#3B82F6";
const INACTIVE = "#94A3B8";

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
  return (
    <Tab.Navigator
      screenOptions={{
        headerTitle: "FairBro",
        headerRight: () => <AvatarBadge />,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.label,
        tabBarActiveTintColor: PRIMARY,
        tabBarInactiveTintColor: INACTIVE,
      }}
    >
      <Tab.Screen
        name="GroupsTab"
        component={GroupsStackNavigator}
        options={{
          tabBarLabel: "Nhóm",
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? "people" : "people-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tab.Screen
        name="Balance"
        component={BalanceScreen}
        options={{
          tabBarLabel: "Số dư",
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
        component={DebtDetailScreen}
        options={{
          tabBarLabel: "Hóa đơn",
          tabBarIcon: ({ focused, color }) => (
            <Ionicons
              name={focused ? "receipt" : "receipt-outline"}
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
          tabBarLabel: "Cài đặt",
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
  tabBar: {
    height: 64,
    backgroundColor: "#fff",
  },

  label: {
    fontSize: 11,
    fontWeight: "600",
  },

  materialFabWrapper: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: -16, // ✅ Đẩy FAB, không đụng dấu +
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
    backgroundColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
  },

  avatarText: {
    fontSize: 12,
    fontWeight: "700",
  },
});