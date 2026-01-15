// src/components/templates/GroupListTemplate.tsx
import React from "react";
import { View, StyleSheet } from "react-native";
import { Group } from "@/services/api/group.api";
import { GroupList } from "@/components/organisms/GroupList/GroupList";
import { Text } from "@/components/atoms/Text/Text";

interface Props {
  groups: Group[];
  totalBalance: number;
}

export const GroupListTemplate: React.FC<Props> = ({
  groups,
  totalBalance,
}) => {
  const isPositive = totalBalance >= 0;

  return (
    <View style={styles.container}>
      {/* Title */}
      <Text style={styles.title}>Nhóm của tôi</Text>

      {/* Balance card */}
      <View style={styles.card}>
        <Text style={styles.label}>Tổng quan tài chính</Text>
        <Text
          style={[
            styles.amount,
            { color: isPositive ? "#22C55E" : "#EF4444" },
          ]}
        >
          {isPositive ? "+" : ""}
          {(totalBalance / 1000).toFixed(0)}k VND
        </Text>
      </View>

      {/* Group list */}
      <GroupList groups={groups} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    padding: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 16,
    borderRadius: 18,
    marginBottom: 20,
  },
  label: {
    color: "#64748B",
    fontSize: 14,
  },
  amount: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8,
  },
});
