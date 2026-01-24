import { useState, useCallback, useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import Toast from "react-native-toast-message";
import {
  useFocusEffect,
  useRoute,
  useNavigation,
} from "@react-navigation/native";

import { GroupListTemplate } from "@/components/templates/GroupListTemplate";
import { getGroups, Group, joinGroupByCodeApi } from "@/services/api/group.api";

export function GroupListScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);

  const [showJoinModal, setShowJoinModal] = useState(false);
  const [inviteCode, setInviteCode] = useState("");
  const [keyword, setKeyword] = useState("");

  /* ================= LOAD GROUPS ================= */

  const loadGroups = async () => {
    try {
      setLoading(true);
      const data = await getGroups();
      setGroups(data);
    } catch {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không thể tải danh sách nhóm",
      });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadGroups();
    }, []),
  );

  /* ================= OPEN JOIN MODAL FROM NAV ================= */
  useEffect(() => {
    if (route.params?.openJoin) {
      setShowJoinModal(true);

      // ✅ CLEAR PARAM NGAY SAU KHI DÙNG
      navigation.setParams({ openJoin: false });
    }
  }, [route.params?.openJoin]);

  /* ================= JOIN GROUP ================= */

  const handleJoinGroup = async () => {
    if (!inviteCode.trim()) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Vui lòng nhập mã mời",
      });
      return;
    }

    const code = inviteCode.includes("/")
      ? inviteCode.split("/").pop()!
      : inviteCode.trim();

    try {
      await joinGroupByCodeApi(code);

      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Bạn đã tham gia nhóm",
      });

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

      Toast.show({ type: "error", text1: "Lỗi", text2: message });
    }
  };

  /* ================= UI ================= */

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center bg-slate-50 dark:bg-slate-900">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  const filteredGroups = groups.filter((g) =>
    g.name.toLowerCase().includes(keyword.toLowerCase()),
  );

  return (
    <View className="flex-1 bg-slate-50 dark:bg-slate-900">
      <GroupListTemplate
        groups={filteredGroups}
        keyword={keyword}
        onChangeKeyword={setKeyword}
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
