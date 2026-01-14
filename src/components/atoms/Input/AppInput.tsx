import { View, TextInput, StyleSheet, Pressable } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";

type Props = {
  value: string;
  onChangeText: (v: string) => void;
  secureTextEntry?: boolean;
  type?: "email" | "password";
  placeholder?: string;
};

export default function AppInput({
  value,
  onChangeText,
  secureTextEntry = false,
  type = "email",
  placeholder,
}: Props) {
  const [hide, setHide] = useState<boolean>(secureTextEntry);

  return (
    <View style={styles.container}>
      {/* LEFT ICON */}
      <Ionicons
        name={type === "email" ? "mail-outline" : "lock-closed-outline"}
        size={20}
        color="#6b7280"
      />

      <TextInput
        value={value}
        onChangeText={onChangeText}
        secureTextEntry={hide}
        placeholder={placeholder}
        style={styles.input}
        keyboardType={type === "email" ? "email-address" : "default"}
        autoCapitalize={type === "email" ? "none" : "sentences"}
      />

      {/* RIGHT ICON */}
      {type === "password" && (
        <Pressable onPress={() => setHide(!hide)}>
          <Ionicons
            name={hide ? "eye-off-outline" : "eye-outline"}
            size={20}
            color="#6b7280"
          />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    height: 48,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    borderRadius: 10,
    paddingHorizontal: 12,
    gap: 8,
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
});
