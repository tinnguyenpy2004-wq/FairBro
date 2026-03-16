import React, { useState, useEffect } from "react";
import { View, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Modal, StyleSheet } from "react-native";
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";
import { useNavigation, useRoute } from "@react-navigation/native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColorScheme } from "nativewind";
import Toast from "react-native-toast-message";

import { Text } from "../atoms/Text/Text";
import { useLanguageStore } from "@/services/store/language.store";
import { useAuthStore } from "@/services/store/auth.store";
import {
  getGroupDetailApi,
  updateGroupApi,
  GroupInfo,
  GroupMember,
} from "@/services/api/group.api";
import { 
  addTempMemberApi, 
  deleteTempMemberApi, 
  updateTempMemberApi,
  kickMemberApi
} from "@/services/api/group.api";
import { useBlockStore } from "@/services/store/block.store";
import { reportUserApi, blockUserApi } from "@/services/api/user.api";

export default function GroupEditScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId } = route.params;

  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentUser = useAuthStore((s) => s.user);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [group, setGroup] = useState<GroupInfo | null>(null);
  const [members, setMembers] = useState<GroupMember[]>([]);
  
  const [newName, setNewName] = useState("");
  const [isAdding, setIsAdding] = useState(false);
  const [newMemberName, setNewMemberName] = useState("");
  
  // Custom Modal State
  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState<string | null>(null);
  const [unsavedModalVisible, setUnsavedModalVisible] = useState(false);

  // UGC State
  const blockUser = useBlockStore((s) => s.blockUser);
  const unblockUser = useBlockStore((s) => s.unblockUser);
  const blockedUserIds = useBlockStore((s) => s.blockedUserIds);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmModalConfig, setConfirmModalConfig] = useState<any>({});

  // Fetch Data
  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await getGroupDetailApi(groupId);
      setGroup(res.group);
      setMembers(res.members);
      setNewName(res.group.name);
    } catch (err) {
      Toast.show({ type: "error", text1: "Lỗi", text2: "Không thể tải thông tin nhóm" });
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [groupId]);

  // Actions
  const handleSaveName = async () => {
    if (!group || !newName.trim()) return;
    try {
      setSaving(true);
      await updateGroupApi(group.id, { 
        name: newName.trim(),
        custom_group_type: group.group_type || "other"
      });
      Toast.show({ type: "success", text1: t.common?.success || "Thành công", text2: t.group_settings?.update_name_success || "Đã cập nhật tên nhóm" });
      navigation.goBack();
    } catch (err: any) {
      Toast.show({ type: "error", text1: "Lỗi", text2: err?.response?.data?.message || "Lỗi cập nhật" });
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePress = (memberId: string) => {
      setMemberToDelete(memberId);
      setDeleteModalVisible(true);
  };

  const confirmDeleteMember = async () => {
      if (!memberToDelete) return;

      const member = members.find(m => m.user.id === memberToDelete);
      if (!member) return;

      try {
          if (member.is_guest) {
            await deleteTempMemberApi(groupId, memberToDelete);
          } else {
            await kickMemberApi(groupId, memberToDelete);
          }
          fetchData(); // Reload
          Toast.show({ type: "success", text1: t.group_settings?.delete_member_success || "Đã xóa thành viên" });
      } catch (err: any) {
          const errorCode = err?.response?.data?.error_code;
          let errorMsg = err?.response?.data?.message || t.group_settings?.delete_member_error_debt || "Không thể xóa thành viên";
          
          if (errorCode === 'CANNOT_KICK_OWNER') errorMsg = "Không thể xóa owner của nhóm";
          else if (errorCode === 'NOT_MEMBER') errorMsg = "Thành viên này đã rời nhóm";
          else if (errorCode === 'NOT_OWNER') errorMsg = "Chỉ owner mới có thể xóa thành viên";

          Toast.show({ 
            type: "error", 
            text1: t.group_detail?.delete_error || "Lỗi khi xóa", 
            text2: errorMsg
          });
      } finally {
          setDeleteModalVisible(false);
          setMemberToDelete(null);
      }
  };

  const handleBack = () => {
    if (group && group.owner_id === currentUser?.id && newName.trim() !== group.name) {
      setUnsavedModalVisible(true);
    } else {
      navigation.goBack();
    }
  };

  const handleReportMember = (memberId: string) => {
    setConfirmModalConfig({
      title: t.group_settings?.report_user || "Báo cáo người dùng",
      message: t.group_settings?.report_user_msg || "Người dùng này đã đăng nội dung không phù hợp hoặc lăng mạ? Báo cáo sẽ được xử lý trong 24 giờ.",
      confirmText: t.group_settings?.report || "Báo cáo",
      onConfirm: async () => {
        try {
          setConfirmModalVisible(false);
          await reportUserApi(memberId);
          Toast.show({ type: "success", text1: t.group_settings?.report_success || "Thành công", text2: t.group_settings?.report_success_msg || "Chúng tôi sẽ xem xét trong 24h tới." });
        } catch (e: any) {
          Toast.show({ type: "error", text1: t.common?.error || "Lỗi", text2: t.group_settings?.report_error || "Lỗi báo cáo" });
        }
      }
    });
    setConfirmModalVisible(true);
  };

  const handleBlockMember = (memberId: string) => {
    const member = members.find(m => m.user.id === memberId);
    const memberName = member?.user.name || memberId;
    setConfirmModalConfig({
      title: t.group_settings?.block_user || "Chặn người dùng",
      message: t.group_settings?.block_user_msg || "Bạn sẽ không thấy bất kỳ lịch sử chi tiêu nào do người này tạo nữa. Tiếp tục?",
      confirmText: t.group_settings?.block || "Chặn",
      onConfirm: async () => {
        setConfirmModalVisible(false);
        // Save to local store FIRST - this works without BE
        blockUser(memberId);
        Toast.show({ type: "success", text1: t.group_settings?.block_success || "Đã chặn người dùng 🎉" });
        navigation.goBack();
        // Try API call silently (best-effort, no error shown if BE unavailable)
        try {
          await blockUserApi(memberId);
        } catch (e) {
          // BE unavailable - block still saved locally
          console.log("[Block] API unavailable, saved locally only");
        }
      }
    });
    setConfirmModalVisible(true);
  };

  const handleUnblockMember = (memberId: string) => {
    setConfirmModalConfig({
      title: t.group_settings?.unblock_user || "Bỏ chặn người dùng",
      message: t.group_settings?.unblock_user_msg || "Bạn sẽ thấy lại các khoản chi tiêu của người này. Tiếp tục?",
      confirmText: t.group_settings?.unblock || "Bỏ chặn",
      onConfirm: () => {
        setConfirmModalVisible(false);
        unblockUser(memberId);
        Toast.show({ type: "success", text1: t.group_settings?.unblock_success || "Đã bỏ chặn người dùng ✅" });
      }
    });
    setConfirmModalVisible(true);
  };

  const handleAddMember = async (name: string) => {
    if (!name.trim()) {
      setIsAdding(false);
      return;
    }
    try {
      await addTempMemberApi(groupId, name.trim());
      fetchData();
      Toast.show({ type: "success", text1: t.group_settings?.add_member_success || "Đã thêm thành viên" });
    } catch (err) {
      Toast.show({ type: "error", text1: t.group_settings?.add_member_error || "Lỗi thêm thành viên" });
    } finally {
      setIsAdding(false);
    }
  };

  const handleUpdateMemberName = async (memberId: string, name: string) => {
     try {
      await updateTempMemberApi(groupId, memberId, name.trim());
      // No toast to avoid spam
    } catch (err) {
      // Silent error or small toast
    }
  };

  if (loading) {
    return (
      <LoadingScreen />
    );
  }



  const handleConfirmAdd = async () => {
    if (!newMemberName.trim()) {
      setIsAdding(false);
      return;
    }
    await handleAddMember(newMemberName);
    setNewMemberName(""); // Reset
  };

  return (
    <View className="flex-1 bg-slate-100 dark:bg-slate-900">
      {/* Header Custom */}
      {/* ... keeping header same ... */}
       <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 shadow-sm pt-12">
         <TouchableOpacity onPress={handleBack}>
            <MaterialCommunityIcons name="close" size={24} color={isDark ? "white" : "black"} />
         </TouchableOpacity>
         <Text className="text-xl font-bold text-slate-800 dark:text-white">{t.group_settings?.edit_group || "Chỉnh sửa nhóm"}</Text>
         {group?.owner_id === currentUser?.id ? (
           <TouchableOpacity onPress={handleSaveName} disabled={saving} hitSlop={{top: 15, bottom: 15, left: 15, right: 15}} style={{ padding: 4 }}>
              {saving ? <ActivityIndicator color="#3B82F6" /> : <Text className="text-blue-500 font-bold text-lg">{t.group_settings?.save || "Lưu"}</Text>}
           </TouchableOpacity>
         ) : <View style={{ width: 40 }} />}
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} // Adjust as needed
      >
      <ScrollView className="flex-1 px-4 py-6" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Name Input */}
        <View className="mb-6">
             <Text className="text-slate-900 dark:text-white font-bold text-base mb-2">{t.create_group?.group_name_label?.replace(' *', '') || "Tên nhóm"}</Text>
             <TextInput 
                value={newName}
                onChangeText={setNewName}
                editable={group?.owner_id === currentUser?.id}
                style={{ fontSize: 18 }}
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white p-4 rounded-xl shadow-sm"
             />
        </View>

        {/* Members */}
        <View className="flex-row justify-between items-center mb-2">
            <Text className="text-slate-900 dark:text-white font-bold text-base">{t.group_detail?.members || "Thành viên"} ({members.length})</Text>
            {group?.owner_id === currentUser?.id && (
              <TouchableOpacity onPress={() => setIsAdding(true)}>
                  <Text className="text-blue-500 font-bold">+ {t.group_detail?.add_member || "Thêm"}</Text>
              </TouchableOpacity>
            )}
        </View>

        <View className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden mb-10">
            {members.map((m, idx) => (
                <View key={m.user.id} className={`flex-row items-center p-4 ${idx !== 0 ? 'border-t border-slate-100 dark:border-slate-700' : ''}`} style={{ opacity: !m.is_active ? 0.5 : 1 }}>
                    <View className={`w-10 h-10 rounded-full justify-center items-center mr-3 ${m.role === 'owner' ? 'bg-blue-100' : 'bg-pink-100'}`}>
                         <Text className={`font-bold ${m.role === 'owner' ? 'text-blue-600' : 'text-pink-600'}`}>
                            {m.user.name.charAt(0).toUpperCase()}
                         </Text>
                    </View>
                    <View className="flex-1">
                        <TextInput 
                            defaultValue={m.user.name}
                            className="text-slate-900 dark:text-white font-semibold text-base"
                            onEndEditing={(e) => handleUpdateMemberName(m.user.id, e.nativeEvent.text)}
                            editable={m.is_active && group?.owner_id === currentUser?.id}
                        />
                         <View className="flex-row items-center mt-1">
                           <Text className="text-slate-400 text-xs mr-2">{m.role === 'owner' ? t.common?.admin || "Admin" : t.common?.member || "Member"}</Text>
                           {!m.is_active && (
                             <View className="bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                               <Text className="text-xs text-slate-500 dark:text-slate-400">{t.common?.left_group || "Đã rời đi"}</Text>
                             </View>
                           )}
                         </View>
                    </View>
                    <View className="flex-row items-center gap-2">
                      {/* Report User */}
                      {m.user.id !== currentUser?.id && (
                        <TouchableOpacity onPress={() => handleReportMember(m.user.id)}>
                          <MaterialCommunityIcons name="alert-octagon-outline" size={24} color="#f59e0b" />
                        </TouchableOpacity>
                      )}
                      {/* Block / Unblock User */}
                       {m.user.id !== currentUser?.id && (
                         blockedUserIds.includes(m.user.id) ? (
                           <TouchableOpacity onPress={() => handleUnblockMember(m.user.id)}>
                             <MaterialCommunityIcons name="account-check" size={24} color="#22c55e" />
                           </TouchableOpacity>
                         ) : (
                           <TouchableOpacity onPress={() => handleBlockMember(m.user.id)}>
                             <MaterialCommunityIcons name="cancel" size={24} color="#94a3b8" />
                           </TouchableOpacity>
                         )
                       )}
                      {/* Delete Member - ONLY OWNER CAN DELETE OTHERS */}
                      {m.is_active && group?.owner_id === currentUser?.id && m.user.id !== currentUser?.id && (
                          <TouchableOpacity onPress={() => handleDeletePress(m.user.id)}>
                               <MaterialCommunityIcons name="minus-circle-outline" size={24} color="#EF4444" />
                          </TouchableOpacity>
                      )}
                    </View>
                </View>
            ))}

            {isAdding && (
                <View className="flex-row items-center p-4 border-t border-slate-100 dark:border-slate-700 p-4">
                     <View className="w-10 h-10 rounded-full bg-slate-200 justify-center items-center mr-3">
                         <MaterialCommunityIcons name="account-plus" size={20} color="gray" />
                     </View>
                     <TextInput 
                        autoFocus
                        placeholder={t.create_group?.member_name_placeholder || "Tên thành viên mới..."}
                        className="flex-1 text-base text-slate-900 dark:text-white"
                        value={newMemberName}
                        onChangeText={setNewMemberName}
                        onSubmitEditing={handleConfirmAdd}
                        onBlur={() => { if(!newMemberName) setIsAdding(false); }}
                     />
                     <TouchableOpacity onPress={handleConfirmAdd} className="ml-2 bg-blue-100 p-2 rounded-full">
                        <MaterialCommunityIcons name="check" size={20} color="#3B82F6" />
                     </TouchableOpacity>
                </View>
            )}
        </View>
      </ScrollView>
      </KeyboardAvoidingView>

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
              {t.group_settings?.delete_member_title || "Xóa thành viên?"}
            </Text>
            <Text style={[styles.modalMessage, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
              {t.group_settings?.delete_member_msg || "Hành động này sẽ xóa thành viên khỏi nhóm tạm thời."}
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
                onPress={confirmDeleteMember}
              >
                <Text style={isDark ? styles.deleteButtonTextDark : styles.deleteButtonTextLight}>{t.common?.delete || "Xóa"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Unsaved Changes Confirmation Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={unsavedModalVisible}
        onRequestClose={() => setUnsavedModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1E293B' : 'white' }]}>
            <Text style={[styles.modalTitle, { color: isDark ? 'white' : 'black' }]}>
              {t.group_settings?.unsaved_changes_title || "Chưa lưu thay đổi"}
            </Text>
            <Text style={[styles.modalMessage, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
              {t.group_settings?.unsaved_changes_msg || "Bạn có sửa tên nhóm mà chưa lưu. Bạn có chắc chắn muốn thoát?"}
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, isDark ? styles.cancelButtonDark : styles.cancelButtonLight]} 
                onPress={() => setUnsavedModalVisible(false)}
              >
                <Text style={isDark ? styles.cancelButtonTextDark : styles.cancelButtonTextLight}>{t.common?.cancel || "Hủy"}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, isDark ? styles.deleteButtonDark : styles.deleteButtonLight]} 
                onPress={() => {
                  setUnsavedModalVisible(false);
                  navigation.goBack();
                }}
              >
                <Text style={isDark ? styles.deleteButtonTextDark : styles.deleteButtonTextLight}>{t.group_settings?.discard || "Thoát"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Custom Confirmation Modal for Report/Block */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={confirmModalVisible}
        onRequestClose={() => setConfirmModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: isDark ? '#1E293B' : 'white' }]}>
            <Text style={[styles.modalTitle, { color: isDark ? 'white' : 'black' }]}>
              {confirmModalConfig.title}
            </Text>
            <Text style={[styles.modalMessage, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
              {confirmModalConfig.message}
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, isDark ? styles.cancelButtonDark : styles.cancelButtonLight]} 
                onPress={() => setConfirmModalVisible(false)}
              >
                <Text style={isDark ? styles.cancelButtonTextDark : styles.cancelButtonTextLight}>{t.common?.cancel || "Hủy"}</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, isDark ? styles.deleteButtonDark : styles.deleteButtonLight]} 
                onPress={confirmModalConfig.onConfirm}
              >
                <Text style={isDark ? styles.deleteButtonTextDark : styles.deleteButtonTextLight}>{confirmModalConfig.confirmText}</Text>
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
