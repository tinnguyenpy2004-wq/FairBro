import { createStackNavigator } from "@react-navigation/stack";
import { GroupListScreen } from "@/components/screens/GroupListScreen";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import { GroupDebtDetailScreen } from "@/components/screens/GroupDebtDetailScreen";

const Stack = createStackNavigator();

export default function GroupsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GroupList" component={GroupListScreen} />
      <Stack.Screen name="GroupDetail" component={AddExpenseScreen} />
      <Stack.Screen name="DebtDetail" component={GroupDebtDetailScreen} />
    </Stack.Navigator>
  );
}
