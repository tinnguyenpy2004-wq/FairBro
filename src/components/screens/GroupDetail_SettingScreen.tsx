import React, { useState } from "react";
import { Alert, Modal, View, Text, TouchableOpacity } from "react-native";
import Toast from "react-native-toast-message";
import { GroupDetail_SettingsTemplate } from "../templates/GroupDetail_SettingsTemplate";
import {
  GroupInfo,
  GroupMember,
  updateGroupApi,
  createGroupInviteApi,
  regenerateInviteApi,
  deleteGroupApi,
  leaveGroupApi,
} from "@/services/api/group.api";
import {
  addTempMemberApi,
  deleteTempMemberApi,
  updateTempMemberApi,
  kickMemberApi,
} from "@/services/api/group.api";
import { useAuthStore } from "@/services/store/auth.store";
import * as Clipboard from "expo-clipboard";
import { useNavigation, useRoute } from "@react-navigation/native";

interface Props {
  groupData?: GroupInfo;
  members?: GroupMember[];
  onRefresh?: () => void;
}

export function GroupDetail_SettingScreen({
  groupData,
  members,
  onRefresh,
}: Props) {
  const currentUser = useAuthStore((s) => s.user);
  const isOwner = React.useMemo(() => {
    if (!groupData || !currentUser) return false;
    
    // 1. Check ID directly
    if (groupData.owner_id === currentUser.id) return true;

    // 2. Check Member List (Fallback)
    if (members) {
      const me = members.find((m) => m.user.id === currentUser.id);
      if (me && me.role === 'owner') return true;
    }

    return false;
  }, [groupData?.owner_id, currentUser?.id, members]);

  // ===== STATE =====
  const [isEditModal, setIsEditModal] = useState(false);
  const [newName, setNewName] = useState(groupData?.name || "");
  const [saving, setSaving] = useState(false);

  const [inviteLink, setInviteLink] = useState<string | null>(null);
  const [loadingInvite, setLoadingInvite] = useState(false);
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const groupId = route.params?.groupId || groupData?.id;
  const [isAdding, setIsAdding] = useState(false);

  // Custom Modal State
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmModalConfig, setConfirmModalConfig] = useState({
    title: "",
    message: "",
    confirmText: "",
    onConfirm: () => {},
  });

  // ===== HANDLERS =====
  const handleSaveName = async () => {
    if (!groupData?.id || newName.trim() === "") return;

    try {
      setSaving(true);
      await updateGroupApi(groupData.id, { name: newName.trim() });
      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Tên nhóm đã được cập nhật",
      });
      setIsEditModal(false);
      onRefresh?.();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: err?.response?.data?.message || "Cập nhật thất bại",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLeaveGroup = () => {
    setConfirmModalConfig({
      title: "Rời nhóm",
      message: "Bạn có chắc chắn muốn rời khỏi nhóm?",
      confirmText: "Rời nhóm",
      onConfirm: async () => {
        if (!groupId) return;
        try {
            setConfirmModalVisible(false);
            await leaveGroupApi(groupId);
            Toast.show({ type: "success", text1: "Đã rời nhóm" });
            navigation.navigate("GroupList");
        } catch (err: any) {
            const errorCode = err?.response?.data?.error_code;
            let errorMsg = err?.response?.data?.message || "Không thể rời nhóm";
            
            if (errorCode === 'ALREADY_LEFT_GROUP') errorMsg = "Bạn đã rời nhóm này rồi";

            Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: errorMsg
            });
        }
      }
    });
    setConfirmModalVisible(true);
  };

  const handleShowInvite = async () => {
    try {
      setLoadingInvite(true);
      const res = await createGroupInviteApi(groupData!.id);
      setInviteLink(res.invite_link);
    } catch {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không tạo được link mời",
      });
    } finally {
      setLoadingInvite(false);
    }
  };

  const handleRegenerateInvite = async () => {
    try {
      setLoadingInvite(true);
      const res = await regenerateInviteApi(groupData!.id);
      setInviteLink(res.invite_link);
    } catch {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Không regenerate được link",
      });
    } finally {
      setLoadingInvite(false);
    }
  };

  const handleCopyInvite = async () => {
    if (!inviteLink) return;
    await Clipboard.setStringAsync(inviteLink);
    Toast.show({
      type: "success",
      text1: "Đã sao chép",
      text2: "Link mời đã được copy",
    });
  };
  const handleDeleteGroup = () => {
    if (!groupId) return;
    setConfirmModalConfig({
      title: "Xóa nhóm",
      message: "Nhóm sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác.",
      confirmText: "Xóa nhóm",
      onConfirm: async () => {
        try {
          setConfirmModalVisible(false);
          await deleteGroupApi(groupId);
          navigation.goBack();
        } catch (e: any) {
          Toast.show({
            type: "error",
            text1: "Không thể xóa nhóm",
            text2: e?.response?.data?.message || "Có lỗi xảy ra",
          });
        }
      }
    });
    setConfirmModalVisible(true);
  };

// Trong function GroupDetail_SettingScreen:

  // 1. Handler Xóa thành viên
  const handleDeleteMember = async (memberId: string) => {
    if (!groupId) return;

    // Determine if user is temp/guest or regular member
    const member = members?.find(m => m.user.id === memberId);
    if (!member) return;

    Alert.alert(
      "Xóa thành viên",
      "Bạn có chắc chắn muốn xóa thành viên này khỏi nhóm?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              if (member.is_guest) {
                await deleteTempMemberApi(groupId, memberId);
              } else {
                await kickMemberApi(groupId, memberId);
              }
              Toast.show({ type: "success", text1: "Đã xóa thành viên" });
              onRefresh?.(); // Gọi lại để load lại danh sách mới
            } catch (err: any) {
              const errorCode = err?.response?.data?.error_code;
              let errorMsg = err?.response?.data?.message || "Không thể xóa thành viên";
              
              if (errorCode === 'CANNOT_KICK_OWNER') errorMsg = "Không thể xóa owner của nhóm";
              else if (errorCode === 'NOT_MEMBER') errorMsg = "Thành viên này đã rời nhóm";
              else if (errorCode === 'NOT_OWNER') errorMsg = "Chỉ owner mới có thể xóa thành viên";

              Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: errorMsg,
              });
            }
          },
        },
      ]
    );
  };

  // 2. Handler Cập nhật tên thành viên (Sửa trực tiếp)
  const handleUpdateMemberName = async (memberId: string, name: string) => {
    if (!groupId || !name.trim()) return;

    try {
      await updateTempMemberApi(groupId, memberId, name.trim());
      Toast.show({ type: "success", text1: "Đã cập nhật tên" });
      onRefresh?.();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: err?.response?.data?.message || "Cập nhật thất bại",
      });
    }
  };

  const handleInlineAdd = async (fullName: string) => {
    if (!fullName.trim()) {
      setIsAdding(false); // Nếu không nhập gì thì đóng hàng nhập
      return;
    }

    try {
      await addTempMemberApi(groupId, fullName.trim());
      Toast.show({ type: "success", text1: "Đã thêm thành viên" });
      onRefresh?.(); // Load lại danh sách
    } catch (err: any) {
      Toast.show({ type: "error", text1: "Lỗi", text2: "Không thể thêm" });
    } finally {
      setIsAdding(false); // Xong thì ẩn hàng nhập
    }
  };
  return (
    <>
      <GroupDetail_SettingsTemplate
      groupData={groupData}
      members={members}
      canEdit={isOwner}
      isEditModal={isEditModal}
      newName={newName}
      saving={saving}
      inviteLink={inviteLink}
      onRegenerateInvite={handleRegenerateInvite}
      onChangeName={setNewName}
      onOpenEdit={() => {
        setNewName(groupData?.name || "");
        setIsEditModal(true);
      }}
      onCloseEdit={() => setIsEditModal(false)}
      onSaveName={handleSaveName}
      onLeave={handleLeaveGroup}
      onShowInvite={handleShowInvite}
      onNavigate={(name) => console.log("Navigate:", name)}
      onCopyInvite={handleCopyInvite}
      canDelete={isOwner}
      onDeleteGroup={handleDeleteGroup}
      onDeleteMember={handleDeleteMember}
      onUpdateMemberName={handleUpdateMemberName}
      currentUserId={currentUser?.id}
      isAdding={isAdding}
      onToggleAdd={() => setIsAdding(!isAdding)}
      onConfirmAdd={handleInlineAdd}
    />
    {/* Custom Confirmation Modal */}
    <Modal
      animationType="fade"
      transparent={true}
      visible={confirmModalVisible}
      onRequestClose={() => setConfirmModalVisible(false)}
    >
      <View className="flex-1 justify-center items-center bg-black/50">
        <View className="w-[85%] bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-xl">
          <Text className="text-xl font-bold text-slate-900 dark:text-white mb-2 text-center">
            {confirmModalConfig.title}
          </Text>
          <Text className="text-base text-slate-600 dark:text-slate-300 mb-6 text-center">
            {confirmModalConfig.message}
          </Text>
          <View className="flex-row justify-between gap-3">
            <TouchableOpacity 
              className="flex-1 py-3 rounded-xl items-center justify-center bg-slate-100 dark:bg-slate-700"
              onPress={() => setConfirmModalVisible(false)}
            >
              <Text className="text-slate-700 dark:text-slate-50 font-semibold text-base">
                Hủy
              </Text>
            </TouchableOpacity>
            <TouchableOpacity 
              className="flex-1 py-3 rounded-xl items-center justify-center bg-red-100 dark:bg-[#451a1a]"
              onPress={confirmModalConfig.onConfirm}
            >
              <Text className="text-red-600 dark:text-red-300 font-semibold text-base">
                {confirmModalConfig.confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
    </>
  );
}
