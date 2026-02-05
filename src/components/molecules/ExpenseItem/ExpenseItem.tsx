import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Text as AppText } from "@/components/atoms/Text/Text";
import { useColorScheme } from "nativewind";
import { formatCurrency } from "@/utils/formatCurrency";

type Props = {
  title: string;
  paidBy: string;
  amount: number;
  date: string;
  currency?: string;
  categoryIcon?: string;
  onPress?: () => void;
};

export default function ExpenseItem({
  title,
  paidBy,
  amount,
  date,
  currency = "VND",
  categoryIcon,
  onPress,
}: Props) {
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={{
        backgroundColor: isDark ? "#1E293B" : "#fff",
        padding: 16,
        borderRadius: 16,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      }}
    >
      {/* LEFT ICON */}
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: isDark ? "#334155" : "#F1F5F9",
          justifyContent: "center",
          alignItems: "center",
          marginRight: 12,
        }}
      >
        <AppText style={{ fontSize: 20 }}>{categoryIcon || "💰"}</AppText>
      </View>

      {/* CENTER INFO */}
      <View style={{ flex: 1 }}>
        <AppText style={{ fontWeight: "700", fontSize: 16, color: isDark ? "#F8FAFC" : "#0F172A", marginBottom: 4 }}>
          {title}
        </AppText>
        <AppText style={{ fontSize: 13, color: isDark ? "#94A3B8" : "#64748B" }}>
          {paidBy} • {date}
        </AppText>
      </View>

      {/* RIGHT AMOUNT */}
      <View style={{ alignItems: "flex-end" }}>
        <AppText
            style={{
                fontSize: 16,
                fontWeight: "700",
                color: isDark ? "#F8FAFC" : "#0F172A",
            }}
        >
            {formatCurrency(amount)}
        </AppText>
      </View>
    </TouchableOpacity>
  );
}
