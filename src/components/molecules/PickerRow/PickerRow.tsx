import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Text } from '@/components/atoms/Text/Text';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useColorScheme } from 'nativewind';

interface PickerOption {
  id: string;
  label: string;
}

interface PickerRowProps {
  label: string;
  icon: string;
  value: string;
  options: PickerOption[];
  multiple?: boolean;
  selectedIds?: string[];
  onSelect: (value: string | string[]) => void;
}

export function PickerRow({
  label,
  icon,
  value,
  options,
  multiple = false,
  selectedIds = [],
  onSelect,
}: PickerRowProps) {
  const [open, setOpen] = useState(false);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  const textColor = isDark ? '#F8FAFC' : '#1E293B'; // slate-50 : slate-800
  const subTextColor = isDark ? '#94A3B8' : '#64748B'; // slate-400 : slate-500
  const dropdownBg = isDark ? '#334155' : '#e8e9f0'; // slate-700 : gray-200
  const dropdownText = isDark ? '#F8FAFC' : '#0a0a0a';

  return (
    <View>
      {/* ===== ROW ===== */}
      <TouchableOpacity
        style={styles.row}
        onPress={() => setOpen(!open)}
      >
        <View style={styles.left}>
          <MaterialCommunityIcons name={icon as any} size={20} color={textColor} />
          <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        </View>

        <View style={styles.right}>
          <Text style={[styles.value, { color: subTextColor }]}>{value}</Text>
          <MaterialCommunityIcons
            name={open ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={subTextColor}
          />
        </View>
      </TouchableOpacity>

      {/* ===== INLINE DROPDOWN ===== */}
      {open && (
        <View style={[styles.dropdown, { backgroundColor: dropdownBg }]}>
          <View style={{ maxHeight: 220 }}>
            <ScrollView nestedScrollEnabled={true}>
              {options.map((item) => {
                const checked = selectedIds.includes(item.id);
                const itemColor = dropdownText;

                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.item}
                    onPress={() => {
                      if (multiple) {
                        const next = checked
                          ? selectedIds.filter((id) => id !== item.id)
                          : [...selectedIds, item.id];
                        onSelect(next);
                      } else {
                        onSelect(item.id);
                        setOpen(false);
                      }
                    }}
                  >
                    <Text style={[styles.itemText, { color: itemColor }]}>{item.label}</Text>

                    {multiple ? (
                      <MaterialCommunityIcons
                        name={
                          checked
                            ? 'checkbox-marked'
                            : 'checkbox-blank-outline'
                        }
                        size={18}
                        color={itemColor}
                      />
                    ) : (
                      <MaterialCommunityIcons
                        name="check"
                        size={18}
                        color={itemColor}
                        style={{ opacity: checked ? 1 : 0 }}
                      />
                    )}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 14,
    alignItems: 'center',
  },
  left: { flexDirection: 'row', alignItems: 'center' },
  label: { marginLeft: 8, fontSize: 15 },
  right: { flexDirection: 'row', alignItems: 'center' },
  value: { marginRight: 6 },

  dropdown: {
    borderRadius: 12,
    paddingVertical: 6,
    marginBottom: 8,
  },
  item: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  itemText: { fontSize: 16 },
});
