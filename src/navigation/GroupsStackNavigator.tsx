import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { GroupListScreen } from "@/components/screens/GroupListScreen";
import AddExpenseScreen from "@/components/screens/AddExpenseScreen";
import GroupDetailScreen from "@/components/screens/GroupDetailScreen";
import { GroupDebtDetailScreen } from "@/components/screens/GroupDebtDetailScreen";
import TransactionDetailScreen from "@/components/screens/TransactionDetailScreen";
import CreateGroupScreen from '@/components/screens/CreateGroupScreen';
import GroupEditScreen from '@/components/screens/GroupEditScreen';
import GroupShareScreen from '@/components/screens/GroupShareScreen';
import ClaimMemberScreen from '@/components/screens/ClaimMemberScreen';

const Stack = createStackNavigator();

const fastTransitionSpec = {
  open: {
    animation: 'timing',
    config: {
      duration: 250,
    },
  },
  close: {
    animation: 'timing',
    config: {
      duration: 250,
    },
  },
};

export default function GroupsStackNavigator() {
  return (
    <Stack.Navigator screenOptions={{ 
        headerShown: false,
        transitionSpec: {
            open: fastTransitionSpec.open as any,
            close: fastTransitionSpec.close as any,
        }
    }}>
      <Stack.Screen name="GroupList" component={GroupListScreen} />
      <Stack.Screen 
        name="GroupDetail" 
        component={GroupDetailScreen} 
        options={{ 
            cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS 
        }} 
      />
      <Stack.Screen name="AddExpense" component={AddExpenseScreen} />
      <Stack.Screen name="DebtDetail" component={GroupDebtDetailScreen} />
      <Stack.Screen name="TransactionDetail" component={TransactionDetailScreen} />
      <Stack.Screen name="CreateGroup" component={CreateGroupScreen} />
      <Stack.Screen name="GroupEdit" component={GroupEditScreen} />
      <Stack.Screen name="GroupShare" component={GroupShareScreen} />
      <Stack.Screen name="ClaimMember" component={ClaimMemberScreen}/>
    </Stack.Navigator>
  );
}
