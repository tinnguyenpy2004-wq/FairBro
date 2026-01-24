import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AddExpenseScreen from '@/components/screens/AddExpenseScreen';
import { GroupDebtDetailScreen } from '@/components/screens/GroupDebtDetailScreen';
import CreateGroupScreen from '@/components/screens/CreateGroupScreen';
import { GroupListScreen } from '@/components/screens/GroupListScreen';

const Stack = createNativeStackNavigator();

export default function GroupsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GroupList" component={GroupListScreen} />
      <Stack.Screen name="GroupDetail" component={AddExpenseScreen} />
      <Stack.Screen name="DebtDetail" component={GroupDebtDetailScreen} />
    </Stack.Navigator>
  );
}
