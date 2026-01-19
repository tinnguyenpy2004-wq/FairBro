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
      <View className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-900">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const totalBalance = groups.reduce(
    (sum, g) => sum + Number(g.your_balance),
    0
  );

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-900">
      <GroupListTemplate
        groups={groups}
        totalBalance={totalBalance}
      />
    </View>
  );
}
