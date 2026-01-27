// components/screens/ClaimMemberScreen.tsx
import React, { useState, useEffect } from "react";
import { useNavigation, useRoute } from "@react-navigation/native";
import Toast from "react-native-toast-message";
import { apiClient } from "@/services/api/axios.client";
import { claimTempMemberApi } from "@/services/api/group.api";
import { useAuthStore } from "@/services/store/auth.store";
import { updateProfileApi } from "@/services/api/user.api";

import ClaimMemberTemplate from "@/components/templates/ClaimMemberTemplate";

interface GroupMember {
  user_id: string;
  full_name: string;
  avatar_url: string | null;
  role: string;
  is_guest: boolean;
  can_delete: boolean;
  joined_at: string;
}

export default function ClaimMemberScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const currentUserId = useAuthStore((s) => s.user?.id);

  const { groupId } = route.params as { groupId: string };

  const [tempMembers, setTempMembers] = useState<GroupMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUserMember, setCurrentUserMember] = useState<GroupMember | null>(null);

  useEffect(() => {
    const fetchTempMembers = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get(`/api/v1/groups/${groupId}/members`);
        const allMembers: GroupMember[] = res.data.members || [];

        // Lọc: is_guest = true và KHÔNG PHẢI user hiện tại
        const pendingTemps = allMembers.filter(
          (m) => m.is_guest === true && m.user_id !== currentUserId
        );

        console.log("[CLAIM] Current User ID:", currentUserId);
        console.log("[CLAIM] Pending temp members:", pendingTemps.map(m => m.full_name));

        setTempMembers(pendingTemps);

        // Tìm current user member
        const currentMember = allMembers.find(m => m.user_id === currentUserId);
        setCurrentUserMember(currentMember || null);
      } catch (err) {
        console.error("Lỗi tải danh sách:", err);
        Toast.show({
          type: "error",
          text1: "Không tải được danh sách",
          text2: "Vui lòng thử lại",
        });
      } finally {
        setLoading(false);
      }
    };

    fetchTempMembers();
  }, [groupId, currentUserId]);

  const handleClaim = async (tempUserId: string) => {
    try {
      const tempMember = tempMembers.find(m => m.user_id === tempUserId);
      const newName = tempMember ? tempMember.full_name : undefined;
      await claimTempMemberApi(groupId, tempUserId, newName);
      Toast.show({
        type: "success",
        text1: "Xác nhận thành công",
      });
      navigation.replace("GroupDetail", { groupId });
    } catch (err) {
      console.error("Lỗi claim:", err);
      Toast.show({
        type: "error",
        text1: "Xác nhận thất bại",
        text2: "Vui lòng thử lại",
      });
    }
  };

  const handleClaimSelf = async (fullName: string) => {
    try {
      await updateProfileApi({ full_name: fullName });
      Toast.show({
        type: "success",
        text1: "Cập nhật thông tin thành công",
      });
      navigation.replace("GroupDetail", { groupId });
    } catch (err) {
      console.error("Lỗi cập nhật:", err);
      Toast.show({
        type: "error",
        text1: "Cập nhật thất bại",
        text2: "Vui lòng thử lại",
      });
    }
  };

  const handleEnterGroup = () => {
    navigation.replace("GroupDetail", { groupId });
  };

  return (
    <ClaimMemberTemplate
      loading={loading}
      tempMembers={tempMembers}
      onClaim={handleClaim}
      currentUserMember={currentUserMember}
      onClaimSelf={handleClaimSelf}
      onEnterGroup={handleEnterGroup}
    />
  );
}