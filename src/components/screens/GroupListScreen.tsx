import { useState, useCallback, useEffect } from "react";
import { View, ActivityIndicator, Alert } from "react-native";
import Toast from "react-native-toast-message";
import * as SplashScreen from "expo-splash-screen";
import {
  useFocusEffect,
  useRoute,
  useNavigation,
} from "@react-navigation/native";

import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { GroupListTemplate } from "@/components/templates/GroupListTemplate";
import { getGroups, Group, joinGroupByCodeApi, deleteGroupApi } from "@/services/api/group.api";
import { useAuthStore } from "@/services/store/auth.store";

export function GroupListScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);


  const [keyword, setKeyword] = useState("");

  /* ================= LOAD GROUPS ================= */

  const token = useAuthStore(s => s.token);
  
  const loadGroups = async () => {
    // If no token, maybe we shouldn't fetch yet?
    // Actually, Guest login might happen late.
    try {
      setLoading(true);
      const data = await getGroups();
      setGroups(Array.isArray(data) ? data : []);
    } catch {
       // Silent fail or just log? Toast might be annoying on startup
       // But user needs to know.
      //  Toast.show({
      //    type: "error",
      //    text1: "Lỗi",
      //    text2: "Không thể tải danh sách nhóm",
      //  });
      console.log("Failed to load groups (likely no token yet)");
    } finally {
      setLoading(false);
      // Hide splash screen after first load (success or fail)
      SplashScreen.hideAsync();
    }
  };

  useEffect(() => {
    if (token) {
        loadGroups();
    }
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      loadGroups();
    }, []),
  );



  /* ================= JOIN GROUP ================= */



  /* ================= UI ================= */

  if (loading) {
    // Show custom Loading Screen (Logo) while loading initial data
    return <LoadingScreen />;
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
