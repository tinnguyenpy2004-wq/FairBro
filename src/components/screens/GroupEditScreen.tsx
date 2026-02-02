import React, { useState, useEffect } from "react";
import { View, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator, FlatList, KeyboardAvoidingView, Platform, Modal, StyleSheet } from "react-native";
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
  updateTempMemberApi 
} from "@/services/api/group.api";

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
      await updateGroupApi(group.id, { name: newName.trim() });
      Toast.show({ type: "success", text1: "Thành công", text2: "Đã cập nhật tên nhóm" });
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
      try {
          await deleteTempMemberApi(groupId, memberToDelete);
          fetchData(); // Reload
          Toast.show({ type: "success", text1: "Đã xóa thành viên" });
      } catch (err) {
          Toast.show({ type: "error", text1: "Lỗi khi xóa" });
      } finally {
          setDeleteModalVisible(false);
          setMemberToDelete(null);
      }
  };

  const handleAddMember = async (name: string) => {
    if (!name.trim()) {
      setIsAdding(false);
      return;
    }
    try {
      await addTempMemberApi(groupId, name.trim());
      fetchData();
      Toast.show({ type: "success", text1: "Đã thêm thành viên" });
    } catch (err) {
      Toast.show({ type: "error", text1: "Lỗi thêm thành viên" });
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
      <View className="flex-1 bg-slate-50 dark:bg-slate-900 justify-center items-center">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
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
    <View className="flex-1 bg-slate-50 dark:bg-slate-900">
      {/* Header Custom */}
      {/* ... keeping header same ... */}
       <View className="flex-row items-center justify-between px-4 py-3 bg-white dark:bg-slate-800 shadow-sm pt-12">
         <TouchableOpacity onPress={() => navigation.goBack()}>
            <MaterialCommunityIcons name="close" size={24} color={isDark ? "white" : "black"} />
         </TouchableOpacity>
         <Text className="text-lg font-bold text-slate-800 dark:text-white">Chỉnh sửa nhóm</Text>
         <TouchableOpacity onPress={handleSaveName} disabled={saving}>
            {saving ? <ActivityIndicator color="#3B82F6" /> : <Text className="text-blue-500 font-bold">Lưu</Text>}
         </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === "ios" ? "padding" : "height"} 
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20} // Adjust as needed
      >
      <ScrollView className="flex-1 px-4 py-6" contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Name Input */}
        <View className="mb-6">
             <Text className="text-slate-900 dark:text-white font-bold text-base mb-2">Tên nhóm</Text>
             <TextInput 
                value={newName}
                onChangeText={setNewName}
                style={{ fontSize: 18 }}
                className="bg-white dark:bg-slate-800 text-slate-900 dark:text-white p-4 rounded-xl shadow-sm"
             />
        </View>

        {/* Members */}
        <View className="flex-row justify-between items-center mb-2">
            <Text className="text-slate-900 dark:text-white font-bold text-base">Thành viên ({members.length})</Text>
            <TouchableOpacity onPress={() => setIsAdding(true)}>
                <Text className="text-blue-500 font-bold">+ Thêm</Text>
            </TouchableOpacity>
        </View>

        <View className="bg-white dark:bg-slate-800 rounded-xl shadow-sm overflow-hidden mb-10">
            {members.map((m, idx) => (
                <View key={m.user.id} className={`flex-row items-center p-4 ${idx !== 0 ? 'border-t border-slate-100 dark:border-slate-700' : ''}`}>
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
                        />
                         <Text className="text-slate-400 text-xs">{m.role === 'owner' ? t.common?.admin || "Admin" : t.common?.member || "Member"}</Text>
                    </View>
                    {/* Only show delete if not owner or me (logic simplification) */}
                    {m.user.id !== group?.owner_id && (
                        <TouchableOpacity onPress={() => handleDeletePress(m.user.id)}>
                             <MaterialCommunityIcons name="minus-circle-outline" size={24} color="#EF4444" />
                        </TouchableOpacity>
                    )}
                </View>
            ))}

            {isAdding && (
                <View className="flex-row items-center p-4 border-t border-slate-100 dark:border-slate-700 p-4">
                     <View className="w-10 h-10 rounded-full bg-slate-200 justify-center items-center mr-3">
                         <MaterialCommunityIcons name="account-plus" size={20} color="gray" />
                     </View>
                     <TextInput 
                        autoFocus
                        placeholder="Tên thành viên mới..."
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
            <Text style={[styles.modalTitle, { color: isDark ? 'white' : 'black' }]}>Xóa thành viên?</Text>
            <Text style={[styles.modalMessage, { color: isDark ? '#CBD5E1' : '#64748B' }]}>
              Hành động này sẽ xóa thành viên khỏi nhóm tạm thời.
            </Text>
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]} 
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>Hủy</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.modalButton, styles.deleteButton]} 
                onPress={confirmDeleteMember}
              >
                <Text style={styles.deleteButtonText}>Xóa</Text>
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
  cancelButton: {
    backgroundColor: '#F1F5F9', // light slate
  },
  deleteButton: {
    backgroundColor: '#FEE2E2', // light red
  },
  cancelButtonText: {
    color: '#334155', // slate-700
    fontWeight: '600',
    fontSize: 16,
  },
  deleteButtonText: {
    color: '#DC2626', // red-600
    fontWeight: '600',
    fontSize: 16,
  },
});
