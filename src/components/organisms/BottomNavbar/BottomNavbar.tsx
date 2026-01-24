import React from 'react';
import { View, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLanguageStore } from '@/services/store/language.store';
import { useColorScheme } from 'nativewind';

import type { TabType } from "@/services/api/group.api";

interface BottomNavbarProps {
  active: TabType;
  onChange: (tab: TabType) => void;
}

const PRIMARY = '#3B82F6';
const INACTIVE_LIGHT = '#94A3B8';
const INACTIVE_DARK = '#64748B';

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
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  
  const activeColor = PRIMARY;
  const inactiveColor = isDark ? INACTIVE_DARK : INACTIVE_LIGHT;
  const color = active ? activeColor : inactiveColor;
  const textColor = active ? activeColor : (isDark ? '#94A3B8' : '#64748B');

  return (
    <TouchableOpacity style={styles.item} onPress={onPress}>
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={[styles.label, { color: textColor }]}>{label}</Text>
    </TouchableOpacity>
  );
}
export function BottomNavbar({ active, onChange }: BottomNavbarProps) {
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const bgColor = isDark ? '#1E293B' : '#FFFFFF'; // slate-800 : white
  const borderColor = isDark ? '#334155' : '#E5E7EB'; // slate-700 : gray-200

  return (
    <View style={[styles.container, { backgroundColor: bgColor, borderTopColor: borderColor }]}>
      <TabItem
        icon="cash-outline"
        label={t.group_detail.expense}
        active={active === 'expense'}
        onPress={() => onChange('expense')}
      />

      <TabItem
        icon="wallet-outline"
        label={t.group_detail.balance}
        active={active === 'balance'}
        onPress={() => onChange('balance')}
      />

       <TabItem
        icon="images-outline"
        label={t.gallery?.title || "Photos"}
        active={active === 'photos'}
        onPress={() => onChange('photos')}
      />

      <TabItem
        icon="settings-outline"
        label={t.group_detail.settings}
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
    borderTopWidth: 1,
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
