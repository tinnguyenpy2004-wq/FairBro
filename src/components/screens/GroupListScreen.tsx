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
import { joinGroupByCodeApi } from "@/services/api/group.api";

export function GroupListScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);

  // modal join
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [inviteCode, setInviteCode] = useState("");

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await getGroups();
      setGroups(data);
    } catch (err: any) {
      Alert.alert("Lỗi", "Không thể tải danh sách nhóm");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadGroups();
    }, [])
  );

  // 🔥 JOIN GROUP
  const handleJoinGroup = async () => {
    if (!inviteCode.trim()) {
      Alert.alert("Lỗi", "Vui lòng nhập mã mời");
      return;
    }

    // cho phép paste cả link
    const code = inviteCode.includes("/")
      ? inviteCode.split("/").pop()!
      : inviteCode.trim();

    try {
      await joinGroupByCodeApi(code);
      Alert.alert("Thành công", "Bạn đã tham gia nhóm");
      setShowJoinModal(false);
      setInviteCode("");
      loadGroups();
    } catch (err: any) {
      const apiError = err?.response?.data;

      let message = "Không thể tham gia nhóm";
      switch (apiError?.error) {
        case "INVALID_CODE":
          message = "Mã mời không hợp lệ";
          break;
        case "ALREADY_JOINED":
          message = "Bạn đã ở trong nhóm này";
          break;
        case "CODE_EXPIRED":
          message = "Mã mời đã hết hạn";
          break;
        default:
          message = apiError?.message || message;
      }

      Alert.alert("Lỗi", message);
    }
  };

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
        keyword=""
        onChangeKeyword={() => {}}
        onPressAdd={() => setShowJoinModal(true)}
        showJoinModal={showJoinModal}
        inviteCode={inviteCode}
        onChangeInviteCode={setInviteCode}
        onCloseJoin={() => setShowJoinModal(false)}
        onJoinGroup={handleJoinGroup}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
