// src/components/screens/GroupListScreen.tsx
import { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";

import { GroupListTemplate } from "@/components/templates/GroupListTemplate";
import { getGroups, Group } from "@/services/api/group.api";

export function GroupListScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);

  // ✅ tách hàm fetch ra rõ ràng
  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await getGroups(); // 🔥 API thật
      setGroups(data);
    } catch (err: any) {
      console.error("❌ LOAD GROUPS FAILED:", err?.message);
      Alert.alert(
        "Lỗi",
        err?.message || "Không thể tải danh sách nhóm"
      );
    } finally {
      setLoading(false);
    }
  };

  // ✅ chạy mỗi lần screen được focus
  useFocusEffect(
    useCallback(() => {
      loadGroups();
    }, [])
  );

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const totalBalance = groups.reduce(
    (sum, g) => sum + Number(g.your_balance),
    0
  );

  return (
    <View style={styles.container}>
      <GroupListTemplate
        groups={groups}
        totalBalance={totalBalance}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
  },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
