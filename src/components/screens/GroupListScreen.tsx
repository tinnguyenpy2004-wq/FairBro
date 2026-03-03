import { useState, useCallback, useEffect, useLayoutEffect } from "react";
import { View, ActivityIndicator, Alert, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useColorScheme } from "nativewind";
import { Colors } from "@/constants/Colors";
import Toast from "react-native-toast-message";
import * as SplashScreen from "expo-splash-screen";
import {
  useFocusEffect,
  useRoute,
  useNavigation,
} from "@react-navigation/native";

import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { GroupListTemplate } from "@/components/templates/GroupListTemplate";
import { Group } from "@/domain/models/Group";
import { useAuthStore } from "@/services/store/auth.store";
import { deleteGroupApi, getGroups } from "@/services/api/group.api";

export function GroupListScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";
  const textColor = isDark ? Colors.dark.text : Colors.light.text;

  const [keyword, setKeyword] = useState("");

  useLayoutEffect(() => {
    navigation.getParent()?.setOptions({
      headerRight: () => (
        <TouchableOpacity 
          onPress={() => {
            setShowSearch(prev => !prev);
            // Optional: Clear keyword when closing?
            // if (showSearch) setKeyword(""); 
          }} 
          style={{ marginRight: 16 }}
        >
          <Ionicons name={showSearch ? "search" : "search-outline"} size={24} color={textColor} />
        </TouchableOpacity>
      ),
    });
  }, [navigation, showSearch, textColor]);

  /* ================= LOAD GROUPS ================= */

  const token = useAuthStore((s) => s.token);
  const user = useAuthStore((s) => s.user);

  const loadGroups = async () => {
    if (!token) {
      console.log("No token yet, skipping group fetch");
      setLoading(false);
      SplashScreen.hideAsync();
      return;
    }

    try {
      setLoading(true);

      const groups = await getGroups(); // ✅ Group[]

      console.log("Loaded groups:", groups);

      setGroups(groups);
    } finally {
      setLoading(false);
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
    <View className="flex-1 bg-slate-100 dark:bg-slate-900">
      <GroupListTemplate
        groups={filteredGroups}
        keyword={keyword}
        showSearch={showSearch}
        subscriptionTier={user?.subscription_tier}
        groupsRemaining={user?.groups_remaining}
        onChangeKeyword={setKeyword}
        onPressAdd={() => {}} // Placeholder or remove from interface if cleaned up
        showJoinModal={false} // Placeholder
        inviteCode=""
        onChangeInviteCode={() => {}}
        onCloseJoin={() => {}}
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
            ],
          );
        }}
      />
    </View>
  );
}
