import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthNavigator from "./AuthNavigator";
import GroupNavigator from "./GroupNavigator";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import { CreateGroupScreen } from "@/components/screens/CreateGroupScreen";
import { GroupDebtDetailScreen } from "@/components/screens/GroupDebtDetailScreen";

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  AddExpense: undefined;
  CreateGroup: undefined;
  DebtDetail: { groupId: string };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {/* AUTH FLOW */}
        <Stack.Screen name="Auth" component={AuthNavigator} />

        {/* MAIN FLOW */}
        <Stack.Screen name="Main" component={GroupNavigator} />

        {/* FULL SCREEN (NO TAB) */}
        {/* FULL SCREEN (NO TAB) */}
        <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
        <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
        <Stack.Screen name="DebtDetail" component={GroupDebtDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
