import React from "react";
import { View, TouchableOpacity, StyleSheet, Text } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";

function AvatarBadge() {
  const navigation = useNavigation<any>();
  const user = useAuthStore((s) => s.user);
  // Hide badge for guest sessions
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
        <Text style={styles.avatarText}>{initials || "U"}</Text>
      </View>
    </TouchableOpacity>
  );
}

import GroupsStackNavigator from "./GroupsStackNavigator";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
import SettingsScreen from "@/components/screens/SettingsScreen";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";

const Tab = createBottomTabNavigator();

const PRIMARY = "#3B82F6";
const INACTIVE = "#94A3B8";

type FabButtonProps = {
  children: React.ReactNode;
  onPress?: (event?: any) => void;
};

function FabButton({ children, onPress }: FabButtonProps) {
  return (
    <TouchableOpacity
      style={styles.fabWrapper}
      onPress={onPress}
      activeOpacity={0.85}
    >
      <View style={styles.fab}>{children}</View>
    </TouchableOpacity>
  );
}

export default function GroupNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: "#fff" },
        headerTitle: "FairBro",
        headerRight: () => <AvatarBadge />,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.label,
      }}
    >
      {/* Nhóm */}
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

      {/* Số dư */}
      <Tab.Screen
        name="Balance"
        component={GroupDetailScreen}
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

      {/* FAB - Thêm */}
      <Tab.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={{
          tabBarLabel: "",
          tabBarIcon: () => <Ionicons name="add" size={32} color="#fff" />,
          tabBarButton: (props) => <FabButton {...props} />,
        }}
      />

      {/* Hóa đơn */}
      <Tab.Screen
        name="Expenses"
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

      {/* Cài đặt */}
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

const styles = StyleSheet.create({
  tabBar: {
    height: 64,
    backgroundColor: "#fff",
    borderTopWidth: 0,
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
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E0E7FF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: "#1E40AF", fontWeight: "700" },
});
