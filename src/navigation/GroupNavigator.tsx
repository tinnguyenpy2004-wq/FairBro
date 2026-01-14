// src/navigation/GroupNavigator.tsx
import React from "react";
import { View, TouchableOpacity, Platform } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColorScheme } from "nativewind";

import GroupsStackNavigator from "./GroupsStackNavigator";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import BalanceScreen from "@/components/screens/BalanceScreen";

const Tab = createBottomTabNavigator();

const COLORS = {
  light: {
    primary: "#3B82F6",
    inactive: "#94A3B8",
    background: "#FFFFFF",
    border: "#E5E7EB",
  },
  dark: {
    primary: "#3B82F6",
    inactive: "#FFFFFF",
    background: "#1E293B",
    border: "#334155",
  }
};

type FabButtonProps = {
  children: React.ReactNode;
  onPress?: (event?: any) => void;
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
          elevation: 5, // NativeWind shadow utilities sometimes tricky on Android elevation, keeping explicit style for safety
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

export default function GroupNavigator() {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const theme = colorScheme === 'dark' ? COLORS.dark : COLORS.light;
  
  // Calculate dynamic tab bar height and padding based on safe area
  const tabBarHeight = 60 + (Platform.OS === 'ios' ? insets.bottom : insets.bottom + 12);
  const paddingBottom = Platform.OS === 'ios' ? 0 : insets.bottom + 8;

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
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
          tabBarLabel: "Hóa đơn",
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
          tabBarLabel: "Số dư",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="wallet-outline"
              size={size}
              color={focused ? theme.primary : theme.inactive}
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
          // Empty icon to not mess up spacing, button is rendered by tabBarButton
          tabBarIcon: () => null,
          tabBarButton: (props) => <FabButton {...props} borderColor={theme.background}><Ionicons name="add" size={32} color="#fff" /></FabButton>,
        }}
      />

      {/* Ảnh (Photos) - Placeholder using GroupDetailScreen for now */}
      <Tab.Screen
        name="Photos"
        component={GroupDetailScreen}
        options={{
          tabBarLabel: "Ảnh",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="images-outline"
              size={size}
              color={focused ? theme.primary : theme.inactive}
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
});
