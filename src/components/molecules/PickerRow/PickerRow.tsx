import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  FlatList,
} from 'react-native';
import { Text } from '@/components/atoms/Text/Text';
import { MaterialCommunityIcons } from '@expo/vector-icons';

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

  return (
    <View>
      {/* ===== ROW ===== */}
      <TouchableOpacity
        style={styles.row}
        onPress={() => setOpen(!open)}
      >
        <View style={styles.left}>
          <MaterialCommunityIcons name={icon as any} size={20} />
          <Text style={styles.label}>{label}</Text>
        </View>

        <View style={styles.right}>
          <Text style={styles.value}>{value}</Text>
          <MaterialCommunityIcons
            name={open ? 'chevron-up' : 'chevron-down'}
            size={20}
          />
        </View>
      </TouchableOpacity>

      {/* ===== INLINE DROPDOWN ===== */}
      {open && (
        <View style={styles.dropdown}>
          <FlatList
            data={options}
            keyExtractor={i => i.id}
            scrollEnabled={options.length > 5}
            style={{ maxHeight: 220 }}
            renderItem={({ item }) => {
              const checked = selectedIds.includes(item.id);

              return (
                <TouchableOpacity
                  style={styles.item}
                  onPress={() => {
                    if (multiple) {
                      const next = checked
                        ? selectedIds.filter(id => id !== item.id)
                        : [...selectedIds, item.id];
                      onSelect(next);
                    } else {
                      onSelect(item.id);
                      setOpen(false);
                    }
                  }}
                >
                  <Text style={styles.itemText}>{item.label}</Text>

                  {multiple ? (
                    <MaterialCommunityIcons
                      name={
                        checked
                          ? 'checkbox-marked'
                          : 'checkbox-blank-outline'
                      }
                      size={18}
                    />
                  ) : (
                    <MaterialCommunityIcons
                      name="check"
                      size={18}
                      style={{ opacity: checked ? 1 : 0 }}
                    />
                  )}
                </TouchableOpacity>
              );
            }}
          />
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
    backgroundColor: '#e8e9f0',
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
  itemText: { fontSize: 16, color: '#0a0a0a' },
});
