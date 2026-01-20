import React from "react";
import { View, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import AppText from "@/components/atoms/Text/Text";

type Props = {
  title: string;
  paidBy: string;
  amount: number;
  date: string;
  onPressUpload?: () => void;
};
export default function ExpenseItem() {
  return (
    <View style={{ padding: 40, backgroundColor: "red" }}>
      <Text style={{ color: "#fff", fontSize: 20 }}>
        🔥 TEST EXPENSE ITEM 🔥
      </Text>
    </View>
  );
}

export default function ExpenseItem({
  title,
  paidBy,
  amount,
  date,
  onPressUpload,
}: Props) {
  return (
    <View
      style={{
        backgroundColor: "#fff",
        padding: 14,
        borderRadius: 12,
        marginBottom: 12,
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      {/* LEFT */}
      <View style={{ flex: 1 }}>
        <AppText weight="bold">{title}</AppText>
        <AppText size="sm" color="secondary">
          {paidBy} • {date}
        </AppText>
      </View>

      {/* RIGHT - UPLOAD BUTTON */}
      <TouchableOpacity
        onPress={() => {
          console.log("🟢 UPLOAD ICON PRESSED:", title);
          onPressUpload?.();
        }}
        style={{
          padding: 8,
        }}
      >
        <Ionicons name="cloud-upload-outline" size={24} color="#2563eb" />
      </TouchableOpacity>
    </View>
  );
}
