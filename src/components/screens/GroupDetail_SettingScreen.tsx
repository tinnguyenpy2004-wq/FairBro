import React, { useState } from "react";
import { Alert } from "react-native";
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
import { useAuthStore } from "@/services/store/auth.store";
import * as Clipboard from "expo-clipboard";
import { useNavigation, useRoute } from "@react-navigation/native";
import { addTempMemberApi, deleteTempMemberApi, updateTempMemberApi } from "@/services/api/group.api";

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
    Alert.alert("Rời nhóm", "Bạn có chắc chắn muốn rời khỏi nhóm?", [
      { text: "Hủy", style: "cancel" },
      { 
        text: "Rời nhóm", 
        style: "destructive",
        onPress: async () => {
             if (!groupId) return;
             try {
                 await leaveGroupApi(groupId);
                 Toast.show({ type: "success", text1: "Đã rời nhóm" });
                 navigation.navigate("GroupList");
             } catch (err: any) {
                 Toast.show({
                     type: "error",
                     text1: "Lỗi",
                     text2: err?.response?.data?.message || "Không thể rời nhóm"
                 });
             }
        }
      },
    ]);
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

    Alert.alert(
      "Xóa nhóm",
      "Nhóm sẽ bị xóa vĩnh viễn. Hành động này không thể hoàn tác.",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa nhóm",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteGroupApi(groupId);

              navigation.goBack();
            } catch (e: any) {
              Toast.show({
                type: "error",
                text1: "Không thể xóa nhóm",
                text2: e?.response?.data?.message || "Có lỗi xảy ra",
              });
            }
          },
        },
      ],
    );
  };

// Trong function GroupDetail_SettingScreen:

  // 1. Handler Xóa thành viên
  const handleDeleteMember = async (memberId: string) => {
    if (!groupId) return;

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
              await deleteTempMemberApi(groupId, memberId);
              Toast.show({ type: "success", text1: "Đã xóa thành viên" });
              onRefresh?.(); // Gọi lại để load lại danh sách mới
            } catch (err: any) {
              Toast.show({
                type: "error",
                text1: "Lỗi",
                text2: err?.response?.data?.message || "Không thể xóa thành viên",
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
  );
}
