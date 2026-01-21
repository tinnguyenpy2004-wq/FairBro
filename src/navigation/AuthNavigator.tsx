import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { MagicLoginScreen } from "@/components/screens/MagicLoginScreen";

export type AuthStackParamList = {
  Login: undefined;
  SignUp: undefined;
  ForgotPassword: undefined;
};

const Stack = createNativeStackNavigator<AuthStackParamList>();

export default function AuthNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Login" component={MagicLoginScreen} />
      
    </Stack.Navigator>
  );
}
