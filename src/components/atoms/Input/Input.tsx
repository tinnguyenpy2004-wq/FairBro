import { View, TextInput, TextInputProps, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props extends TextInputProps {
  iconName?: string;
}

export function Input({ iconName, style, ...props }: Props) {
  return (
    <View style={[styles.container, style]}>
      {iconName && (
        <MaterialCommunityIcons
          name={iconName as any}
          size={20}
          color="#94a3b8"
          style={styles.icon}
        />
      )}
      <TextInput
        {...props}
        placeholderTextColor="#64748b"
        style={[
          styles.input,
          { color: (style as any)?.color || '#fff' } // ✅ lấy color truyền từ ngoài
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderRadius: 8,
    paddingHorizontal: 12,
    marginBottom: 12,
    height: 48,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
});
