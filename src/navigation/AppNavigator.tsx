import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import AuthNavigator from "./AuthNavigator";
import GroupNavigator from "./GroupNavigator";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import { GroupDebtDetailScreen } from "@/components/screens/GroupDebtDetailScreen";
import CreateGroupScreen from "@/components/screens/CreateGroupScreen";
import JoinGroupScreen from "@/components/screens/JoinGroupScreen";
import { SubscriptionScreen } from "@/components/screens/SubscriptionScreen";

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  AddExpense: undefined;
  CreateGroup: undefined;
  JoinGroup: undefined;
  MagicLogin: undefined;
  CheckEmail: { email: string }
  DebtDetail: { groupId: string };
  Subscription: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

import * as Linking from 'expo-linking';

const linking = {
  prefixes: [Linking.createURL("/"), "namapp://"],
  config: {
    screens: {
      JoinGroup: "join-group",
      // Other screens can be added if needed, but only JoinGroup was requested
    },
  },
};

export default function AppNavigator() {
  return (
    <NavigationContainer linking={linking}>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Main" component={GroupNavigator} />
        <Stack.Screen name="Auth" component={AuthNavigator} />
        <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
        <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
        <Stack.Screen name="JoinGroup" component={JoinGroupScreen} />
        <Stack.Screen name="DebtDetail" component={GroupDebtDetailScreen} />
        <Stack.Screen name="Subscription" component={SubscriptionScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
