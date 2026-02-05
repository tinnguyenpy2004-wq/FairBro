import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GroupListScreen } from "@/components/screens/GroupListScreen";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
import { GroupDebtDetailScreen } from "@/components/screens/GroupDebtDetailScreen";
import TransactionDetailScreen from "@/components/screens/TransactionDetailScreen";
import CreateGroupScreen from '@/components/screens/CreateGroupScreen';
import GroupEditScreen from '@/components/screens/GroupEditScreen';
import GroupShareScreen from '@/components/screens/GroupShareScreen';
import ClaimMemberScreen from '@/components/screens/ClaimMemberScreen';
import { SubscriptionScreen } from '@/components/screens/SubscriptionScreen';


const Stack = createNativeStackNavigator();

export default function GroupsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GroupList" component={GroupListScreen} />
      <Stack.Screen name="GroupDetail" component={GroupDetailScreen} />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
      <Stack.Screen name="DebtDetail" component={GroupDebtDetailScreen} />
      <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
      <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
      <Stack.Screen name="GroupEdit" component={GroupEditScreen} />
      <Stack.Screen name="GroupShare" component={GroupShareScreen} />
      <Stack.Screen name="ClaimMember"component={ClaimMemberScreen}/>
      <Stack.Screen name="Subscription" component={SubscriptionScreen} />
    </Stack.Navigator>
  );
}
