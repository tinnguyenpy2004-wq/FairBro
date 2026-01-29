import { View, TextInput, TextInputProps, StyleSheet } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props extends TextInputProps {
  iconName?: string;
}

export function Input({ iconName, style, inputStyle, ...props }: Props & { inputStyle?: any }) {
  return (
    <View style={[styles.container, style]}>
      {iconName && (
        <MaterialCommunityIcons
          name={iconName as any}
          size={30}
          color="gray"
          style={styles.icon}
        />
      )}
      <TextInput
        {...props}
        placeholderTextColor="#64748b"
        style={[
          styles.input,
          { color: (style as any)?.color || '#000' }, // ✅ lấy color truyền từ ngoài
          inputStyle
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderRadius: 14,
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
