// src/navigation/GroupsStackNavigator.tsx
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import {GroupListScreen} from "@/components/screens/GroupListScreen";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";

const Stack = createNativeStackNavigator();

export default function GroupsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GroupList" component={GroupListScreen} />
      <Stack.Screen name="GroupDetail" component={AddExpenseScreen} />
    </Stack.Navigator>
  );
}
