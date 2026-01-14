import { TouchableOpacity, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  disabled?: boolean; // 1. Thêm định nghĩa disabled vào đây
}

export function Button({ title, onPress, style, disabled }: ButtonProps) {
  return (
    <TouchableOpacity 
      onPress={onPress} 
      // 2. Truyền disabled vào TouchableOpacity
      disabled={disabled} 
      // 3. Thêm style mờ khi disabled
      style={[
        styles.defaultButton, 
        style,
        disabled && styles.disabledButton 
      ]} 
    >
      <Text style={styles.text}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  defaultButton: {
    backgroundColor: '#3b82f6',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // Style cho trạng thái bị khóa
  disabledButton: {
    opacity: 0.5, 
    backgroundColor: '#94a3b8', // Màu xám nhạt hơn khi bị disabled
  },
  text: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});