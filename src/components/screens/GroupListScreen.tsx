import { useState, useCallback, useEffect } from "react";
import { View, ActivityIndicator, Alert } from "react-native";
import Toast from "react-native-toast-message";
import {
  useFocusEffect,
  useRoute,
  useNavigation,
} from "@react-navigation/native";

import { GroupListTemplate } from "@/components/templates/GroupListTemplate";
import { getGroups, Group, joinGroupByCodeApi, deleteGroupApi } from "@/services/api/group.api";

export function GroupListScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);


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



  /* ================= JOIN GROUP ================= */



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
        onPressAdd={() => {}} // Placeholder or remove from interface if cleaned up
        showJoinModal={false} // Placeholder
        inviteCode=""
        onChangeInviteCode={() => {}}
        onCloseJoin={() => {}}
        onJoinGroup={() => {}}
        onJoinGroup={() => {}}
        onEditGroup={(group) => {
          navigation.navigate("GroupEdit", { groupId: group.id });
        }}
        onShareGroup={(group) => {
          navigation.navigate("GroupShare", { groupId: group.id });
        }}
        onDeleteGroup={(group) => {
          // Confirm delete
          Alert.alert(
            "Xóa nhóm",
            `Bạn có chắc chắn muốn xóa nhóm "${group.name}"?`,
            [
              { text: "Hủy", style: "cancel" },
              {
                text: "Xóa",
                style: "destructive",
                onPress: async () => {
                  try {
                    setLoading(true);
                    await deleteGroupApi(group.id);
                    Toast.show({
                      type: "success",
                      text1: "Thành công",
                      text2: "Đã xóa nhóm",
                    });
                    loadGroups();
                  } catch (error) {
                    Toast.show({
                      type: "error",
                      text1: "Lỗi",
                      text2: "Không thể xóa nhóm",
                    });
                  } finally {
                    setLoading(false);
                  }
                },
              },
            ]
          );
        }}
      />
    </View>
  );
}
