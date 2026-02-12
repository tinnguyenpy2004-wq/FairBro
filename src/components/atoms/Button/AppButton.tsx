import { TouchableOpacity, Text, ActivityIndicator } from "react-native";

type ButtonVariant = "primary" | "outline" | "ghost";

type Props = {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant;
  className?: string;
  textClassName?: string;
};

export default function AppButton({
  title,
  onPress,
  disabled,
  variant = "primary",
  className = "",
  textClassName = "",
  loading = false,
}: Props) {
  const isPrimary = variant === "primary";
  const isOutline = variant === "outline";

  // Base styles
  const containerBase = "py-4 rounded-3xl items-center justify-center flex-row gap-2";
  let variantStyle = "";
  let textVariantStyle = "";

  if (isPrimary) {
    variantStyle = "bg-[#3B82F6]"; // Blue-500
    textVariantStyle = "text-white";
  } else if (isOutline) {
    variantStyle = "bg-transparent border border-[#3B82F6]";
    textVariantStyle = "text-[#3B82F6]";
  } else {
    // Ghost
    variantStyle = "bg-transparent";
    textVariantStyle = "text-[#3B82F6]";
  }

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
      className={`${containerBase} ${variantStyle} ${disabled || loading ? "opacity-60" : ""} ${className}`}
    >
      {loading && <ActivityIndicator color={isPrimary ? "white" : "#3B82F6"} />}
      <Text
        className={`font-bold text-lg ${textVariantStyle} ${textClassName}`}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}
