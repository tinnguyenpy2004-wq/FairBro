// src/navigation/AppNavigator.tsx
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GroupNavigator from "./GroupNavigator";
import { DebtDetailScreen } from "../components/screens/DebtDetailScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={GroupNavigator} />
        <Stack.Screen name="DebtDetail" component={DebtDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
