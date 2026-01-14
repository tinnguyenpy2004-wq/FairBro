import { Text } from "react-native";

type Props = {
  children: React.ReactNode;
  size?: "sm" | "md" | "lg" | "xl";
  fontSize?: number; // 👈 thêm
  weight?: "normal" | "bold";
  align?: "left" | "center" | "right";
  color?: "primary" | "secondary" | "danger";
};

const sizeMap = {
  sm: 14,
  md: 16,
  lg: 20,
  xl: 28,
};

export default function AppText({
  children,
  size = "md",
  fontSize,
  weight = "normal",
  align = "left",
  color = "primary",
}: Props) {
  return (
    <Text
      style={{
        fontSize: fontSize ?? sizeMap[size], // 👈 ưu tiên fontSize
        fontWeight: weight,
        textAlign: align,
        color:
          color === "primary"
            ? "#111"
            : color === "secondary"
            ? "#6b7280"
            : "#dc2626",
      }}
    >
      {children}
    </Text>
  );
}
