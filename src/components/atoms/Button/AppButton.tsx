import { TouchableOpacity, Text } from "react-native";

type ButtonVariant = "primary" | "outline" | "ghost";

type Props = {
  title: string;
  onPress: () => void;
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
}: Props) {
  const isPrimary = variant === "primary";
  const isOutline = variant === "outline";

  // Base styles
  const containerBase = "py-4 rounded-3xl items-center justify-center";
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
      disabled={disabled}
      activeOpacity={0.7}
      className={`${containerBase} ${variantStyle} ${disabled ? "opacity-60" : ""} ${className}`}
    >
      <Text
        className={`font-bold text-lg ${textVariantStyle} ${textClassName}`}
      >
        {title}
      </Text>
    </TouchableOpacity>
  );
}
