import React, { useState } from "react";
import { Alert, View, Text, TouchableOpacity } from "react-native";
import Toast from "react-native-toast-message";
import { CustomModal } from "@/components/molecules/CustomModal/CustomModal";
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
import { useLanguageStore } from "@/services/store/language.store";
import { reportUserApi, blockUserApi } from "@/services/api/user.api";
import { useBlockStore } from "@/services/store/block.store";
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
  const t = useLanguageStore((s) => s.t);
  const blockUser = useBlockStore((s) => s.blockUser);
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

  const handleDeleteMember = async (memberId: string) => {
    if (!groupId) return;

    // Determine if user is temp/guest or regular member
    const member = members?.find(m => m.user.id === memberId);
    if (!member) return;

    setConfirmModalConfig({
        title: t.group_settings?.delete_member_title || "Xóa thành viên?",
        message: t.group_settings?.delete_member_msg || "Hành động này sẽ xóa thành viên khỏi nhóm tạm thời.",
        confirmText: t.common?.delete || "Xóa",
        onConfirm: async () => {
          try {
            setConfirmModalVisible(false);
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
        }
    });
    setConfirmModalVisible(true);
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

  // --- UGC Handlers ---
  const handleReportMember = (memberId: string) => {
    setConfirmModalConfig({
      title: t.group_settings?.report_user || "Báo cáo người dùng",
      message: t.group_settings?.report_user_msg || "Người dùng này đã đăng nội dung không phù hợp hoặc lăng mạ? Báo cáo sẽ được xử lý trong 24 giờ.",
      confirmText: t.group_settings?.report || "Báo cáo",
      onConfirm: async () => {
        try {
          setConfirmModalVisible(false);
          await reportUserApi(memberId);
          Toast.show({ type: "success", text1: "Thành công", text2: "Chúng tôi sẽ xem xét trong 24h tới." });
        } catch (e: any) {
          Toast.show({ type: "error", text1: "Lỗi", text2: "Lỗi báo cáo" });
        }
      }
    });
    setConfirmModalVisible(true);
  };

  const handleBlockMember = (memberId: string) => {
    setConfirmModalConfig({
      title: t.group_settings?.block_user || "Chặn người dùng",
      message: t.group_settings?.block_user_msg || "Bạn sẽ không thấy bất kỳ lịch sử chi tiêu nào do người này tạo nữa. Tiếp tục?",
      confirmText: t.group_settings?.block || "Chặn",
      onConfirm: async () => {
        try {
          setConfirmModalVisible(false);
          await blockUserApi(memberId); // fake API
          blockUser(memberId); // update local storage
          Toast.show({ type: "success", text1: "Đã chặn người dùng" });
          navigation.goBack(); // quay ra màn danh sách vì giao diện cần render lại để lọc
        } catch (e: any) {
          Toast.show({ type: "error", text1: "Lỗi" });
        }
      }
    });
    setConfirmModalVisible(true);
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
      onReportMember={handleReportMember}
      onBlockMember={handleBlockMember}
    />
    {/* Custom Confirmation Modal */}
    <CustomModal
      visible={confirmModalVisible}
      title={confirmModalConfig.title}
      message={confirmModalConfig.message}
      confirmText={confirmModalConfig.confirmText}
      cancelText={t.common?.cancel || "Hủy"}
      onConfirm={confirmModalConfig.onConfirm}
      onCancel={() => setConfirmModalVisible(false)}
      isDestructive={true}
    />
    </>
  );
}
