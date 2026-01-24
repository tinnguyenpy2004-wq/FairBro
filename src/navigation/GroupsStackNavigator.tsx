import { createStackNavigator } from "@react-navigation/stack";
import { GroupListScreen } from "@/components/screens/GroupListScreen";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
import { GroupDebtDetailScreen } from "@/components/screens/GroupDebtDetailScreen";
import TransactionDetailScreen from "@/components/screens/TransactionDetailScreen";

const Stack = createStackNavigator();

export default function GroupsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GroupList" component={GroupListScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
      <Stack.Screen name="DebtDetail" component={GroupDebtDetailScreen} />
      <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
    </Stack.Navigator>
  );
}
