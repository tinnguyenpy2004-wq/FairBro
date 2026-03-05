import { useState, useCallback, useEffect, useLayoutEffect } from "react";
import { View, ActivityIndicator, Alert, TouchableOpacity, Modal, StyleSheet, Text } from "react-native";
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
import { useLanguageStore } from "@/services/store/language.store";
import { deleteGroupApi, getGroups } from "@/services/api/group.api";

export function GroupListScreen() {
  const route = useRoute<any>();
  const navigation = useNavigation<any>();
  const t = useLanguageStore((s) => s.t);

  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<Group | null>(null);
  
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

  const confirmDeleteGroup = async () => {
    if (!groupToDelete) return;
    try {
      setLoading(true);
      await deleteGroupApi(groupToDelete.id);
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
      setDeleteModalVisible(false);
      setGroupToDelete(null);
    }
  };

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
          setGroupToDelete(group);
          setDeleteModalVisible(true);
        }}
      />

      {/* Custom Delete Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={deleteModalVisible}
        onRequestClose={() => setDeleteModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1E293B' : 'white' }]}>
            <Text style={[styles.modalTitle, { color: isDark ? 'white' : 'black' }]}>
              {t.group_detail?.delete_confirm_title || "Xóa nhóm?"}
            </Text>
            <Text style={[styles.modalMessage, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
              {t.groups?.delete_confirm_msg?.replace("{{name}}", groupToDelete?.name || "") || `Bạn có chắc chắn muốn xóa nhóm "${groupToDelete?.name}"?`}
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, isDark ? styles.cancelButtonDark : styles.cancelButtonLight]} 
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={isDark ? styles.cancelButtonTextDark : styles.cancelButtonTextLight}>{t.common?.cancel || "Hủy"}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, isDark ? styles.deleteButtonDark : styles.deleteButtonLight]} 
                onPress={confirmDeleteGroup}
              >
                <Text style={isDark ? styles.deleteButtonTextDark : styles.deleteButtonTextLight}>{t.common?.delete || "Xóa"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    width: '85%',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  modalMessage: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 24,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButtonLight: {
    backgroundColor: '#F1F5F9', // slate-100
  },
  cancelButtonDark: {
    backgroundColor: '#334155', // slate-700
  },
  deleteButtonLight: {
    backgroundColor: '#FEE2E2', // red-100
  },
  deleteButtonDark: {
    backgroundColor: '#451a1a', // custom dark red
  },
  cancelButtonTextLight: {
    color: '#334155', // slate-700
    fontWeight: '600',
    fontSize: 16,
  },
  cancelButtonTextDark: {
    color: '#F8FAFC', // slate-50
    fontWeight: '600',
    fontSize: 16,
  },
  deleteButtonTextLight: {
    color: '#DC2626', // red-600
    fontWeight: '600',
    fontSize: 16,
  },
  deleteButtonTextDark: {
    color: '#FCA5A5', // red-300
    fontWeight: '600',
    fontSize: 16,
  },
});
