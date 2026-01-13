import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';
import { AddExpenseScreen } from './src/components/screens/AddExpenseScreen';

import { GroupDetail_SettingScreen } from './src/components/screens/GroupDetail_SettingScreen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { CreateGroupScreen } from './src/components/screens/CreateGroupScreen';


export default function App() {
  return (
    // 2. Bọc toàn bộ ứng dụng ở đây
    <SafeAreaProvider>
      <CreateGroupScreen />
    </SafeAreaProvider>
  );
}

