import { TouchableOpacity, Text } from "react-native";

type ButtonVariant = "primary" | "outline" | "ghost";

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  variant?: ButtonVariant;
};

export default function AppButton({
  title,
  onPress,
  disabled,
  variant = "primary",
}: Props) {
  const isPrimary = variant === "primary";

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={{
        backgroundColor: isPrimary ? "#2b7bd3" : "transparent",
        paddingVertical: 24,
        borderRadius: 22,
        alignItems: "center",
        opacity: disabled ? 0.6 : 1,
        borderWidth: variant === "outline" ? 1 : 0,
        borderColor: "#2b7bd3",
      }}
    >
      <Text
        style={{
          color: isPrimary ? "#fff" : "#2b7bd3",
          fontWeight: "700",
          fontSize: 16,
        }}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}
