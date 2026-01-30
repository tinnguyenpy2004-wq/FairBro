import { View, TextInput, TextInputProps } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

interface Props extends TextInputProps {
  iconName?: string;
  containerStyle?: string; // Tailwind classes string
}

export function Input({ iconName, style, containerStyle, ...props }: Props) {
  return (
    <View 
      className={`flex-row items-center bg-[#F2F2F2] dark:bg-slate-800 rounded-2xl px-4 py-3 h-14 ${containerStyle}`} 
      style={style as any}
    >
      {iconName && (
        <MaterialCommunityIcons
          name={iconName as any}
          size={24}
          color="#9CA3AF"
          style={{ marginRight: 12 }}
        />
      )}
      <TextInput
        {...props}
        placeholderTextColor="#9CA3AF"
        style={[{ minHeight: 48 }, props.style]} // Ensure minimum height and pass props.style
        className="flex-1 text-base text-slate-900 dark:text-white"
        textAlignVertical="center" 
      />
    </View>
  );
}
