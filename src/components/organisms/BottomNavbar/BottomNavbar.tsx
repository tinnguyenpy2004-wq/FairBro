import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface BottomNavbarProps {
  active: 'expense' | 'balance' | 'setting';
  onChange: (tab: 'expense' | 'balance' | 'setting') => void;
}

const PRIMARY = '#3B82F6';
const INACTIVE = '#94A3B8';
const BORDER = '#E5E7EB';
const BG = '#FFFFFF';

function TabItem({
  icon,
  label,
  active,
  onPress,
}: {
  icon: string;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const color = active ? PRIMARY : INACTIVE;

  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={[styles.label, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

export function BottomNavbar({ active, onChange }: BottomNavbarProps) {
  return (
    <View style={styles.container}>
      <TabItem
        icon="cash-outline"
        label="Expense"
        active={active === 'expense'}
        onPress={() => onChange('expense')}
      />

      <TabItem
        icon="wallet-outline"
        label="Balance"
        active={active === 'balance'}
        onPress={() => onChange('balance')}
      />

      <TabItem
        icon="settings-outline"
        label="Setting"
        active={active === 'setting'}
        onPress={() => onChange('setting')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    height: 64,
    flexDirection: 'row',
    backgroundColor: BG,
    borderTopWidth: 1,
    borderTopColor: BORDER,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontSize: 12,
    marginTop: 2,
    fontWeight: '500',
  },
});
