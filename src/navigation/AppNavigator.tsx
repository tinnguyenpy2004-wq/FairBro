// src/navigation/AppNavigator.tsx
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GroupListScreen from "@/components/screens/GroupListScreen";
import GroupNavigator from "./GroupNavigator"; // Group Details Tabs
import ProfileScreen from "@/components/screens/ProfileScreen"; // User Profile

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="GroupList"
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="GroupList" component={GroupListScreen} />
        <Stack.Screen name="GroupDetail" component={GroupNavigator} />
        <Stack.Screen name="Profile" component={ProfileScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
