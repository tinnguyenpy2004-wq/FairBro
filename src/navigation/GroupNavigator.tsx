import React from "react";
import { View, TouchableOpacity, StyleSheet, Text, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons, MaterialCommunityIcons, AntDesign } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";
import { useNavigation } from "@react-navigation/native";
import { useAuthStore } from "@/services/store/auth.store";
import { useLanguageStore } from "@/services/store/language.store";

import GroupsStackNavigator from "./GroupsStackNavigator";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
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
    color: "#0F172A",
  },
  dark: {
    primary: "#3B82F6",
    inactive: "#94A3B8",
    background: "#1E293B",
    border: "#334155",
    color: "#FFFFFF",
  }
};

/* ================= CUSTOM FAB ================= */

function FabButton({ children, onPress }: any) {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme === 'dark' ? COLORS.dark : COLORS.light;

  return (
    <TouchableOpacity
      style={styles.fabWrapper}
      onPress={onPress}
      activeOpacity={0.9}
    >
      {/* Floating Button with Shadow and Dynamic Border */}
      <View style={[styles.fab, { borderColor: theme.background }]}>
        {children}
      </View>
    </TouchableOpacity>
  );
}

/* ================= HEADER AVATAR ================= */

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

/* ================= MAIN NAVIGATOR ================= */

export default function GroupNavigator() {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const theme = colorScheme === 'dark' ? COLORS.dark : COLORS.light;
  const t = useLanguageStore((s) => s.t);
  
  const tabBarHeight = 60 + (Platform.OS === 'ios' ? insets.bottom : insets.bottom + 12);
  const paddingBottom = Platform.OS === 'ios' ? 0 : insets.bottom + 8;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: true,
        headerTitle: "FairBro",
        headerRight: () => <AvatarBadge />,
        headerStyle: {
            backgroundColor: theme.background,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 0.5,
            borderBottomColor: theme.border,
        },
        headerTintColor: theme.color,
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
            marginBottom: 6,
            fontWeight: "600",
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.inactive,
      }}
    >

      <Tab.Screen
        name="GroupsTab"
        component={GroupsStackNavigator}
        options={{
          tabBarLabel: t.navigation.expenses,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="receipt-outline" size={size} color={focused ? theme.primary : theme.inactive} />
          ),
        }}
      />

      <Tab.Screen
        name="Balance"
        component={BalanceScreen}
        options={{
          tabBarLabel: t.navigation.balance,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="wallet-outline" size={size} color={focused ? theme.primary : theme.inactive} />
          ),
        }}
      />

      {/* FAB - Create Group */}
      <Tab.Screen
        name="CreateGroup"
        component={CreateGroupScreen}
        options={{
          tabBarLabel: "",
          // Added marginTop to optically center the icon in the circle
          tabBarIcon: () => <AntDesign name="plus" size={28} color="#fff" style={{ marginTop: 2 }} />,
          tabBarButton: (props) => <FabButton {...props} />,
        }}
      />

      <Tab.Screen
        name="Photos"
        component={GroupDetailScreen}
        options={{
          tabBarLabel: t.navigation.photos,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="images-outline" size={size} color={focused ? theme.primary : theme.inactive} />
          ),
        }}
      />

      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: t.navigation.settings,
          tabBarIcon: ({ focused, size }) => (
            <Ionicons name="settings-outline" size={size} color={focused ? theme.primary : theme.inactive} />
          ),
        }}
      />

    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  fabWrapper: {
    top: -24, // Balanced floating position
    justifyContent: "center",
    alignItems: "center",
  },
  fab: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: COLORS.light.primary,
    justifyContent: "center",
    alignItems: "center",
    
    // Nice Shadow
    shadowColor: COLORS.light.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
    
    // Border for cutout effect
    borderWidth: 4, // Thicker border for better cutout
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#EFF6FF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: {
    fontSize: 12,
    fontWeight: "700",
    color: "#1E40AF",
  },
});
