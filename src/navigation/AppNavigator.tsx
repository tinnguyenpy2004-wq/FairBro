// src/navigation/AppNavigator.tsx
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GroupNavigator from "./GroupNavigator";
import { DebtDetailScreen } from "../components/screens/DebtDetailScreen";
import { ForgotPasswordScreen } from "../components/screens/ForgotPasswordScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={GroupNavigator} />
        <Stack.Screen
          name="DebtDetail"
          component={DebtDetailScreen}
          options={{
            headerShown: true,
            title: "Chi tiết nợ",
            headerStyle: { backgroundColor: "#121225" },
            headerTintColor: "#fff",
          }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPasswordScreen}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
