import { createNativeStackNavigator } from "@react-navigation/native-stack";
import GroupNavigator from "./GroupNavigator";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import { CreateGroupScreen } from "@/components/screens/CreateGroupScreen";

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Bottom Tabs */}
      <Stack.Screen name="Tabs" component={GroupNavigator} />

      {/* Fullscreen screens */}
      <Stack.Screen
        name="AddExpense"
        component={AddExpenseScreen}
        options={{ presentation: "card" }}
      />

      <Stack.Screen
        name="CreateGroup"
        component={CreateGroupScreen}
      />
    </Stack.Navigator>
  );
}
