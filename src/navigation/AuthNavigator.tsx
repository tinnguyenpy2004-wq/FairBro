import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MagicLoginScreen } from "@/components/screens/MagicLoginScreen";
import CheckEmailScreen from "@/components/screens/CheckEmailScreen";

export type AuthStackParamList = {
  Login: undefined,
  CheckEmail: { email: string };
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={MagicLoginScreen} />
      <Stack.Screen name="CheckEmail"component={CheckEmailScreen} options={{ headerShown: false }}/>
    </Stack.Navigator>
  );
}
