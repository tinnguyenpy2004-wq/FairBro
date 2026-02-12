import { View, StyleSheet } from "react-native";
import AppInput from "@/components/atoms/Input/AppInput";
import AppText from "@/components/atoms/Text/AppText";

type Props = {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  secureTextEntry?: boolean;
  type?: "email" | "password";
  error?: string;
};

export default function FormInput({
  label,
  value,
  onChangeText,
  secureTextEntry,
  type = "email",
  error,
}: Props) {
  return (
    <View style={styles.container}>
      <AppText>{label}</AppText>

      <View style={styles.inputWrapper}>
        <AppInput
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={secureTextEntry}
          type={type}
        />
      </View>
      {error && <AppText style={{ color: 'red', fontSize: 12 }}>{error}</AppText>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  inputWrapper: {
    marginTop: 4,
  },
});
