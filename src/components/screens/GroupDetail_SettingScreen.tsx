import React from 'react';
import { Alert } from 'react-native';
import { GroupDetail_SettingsTemplate } from '../templates/GroupDetail_SettingsTemplate';
// Import thêm UpdateGroupPayload nếu bạn đã định nghĩa trong file API
import { GroupInfo, GroupMember, updateGroupApi } from '../../services/api/group.api';

interface Props {
  groupData?: GroupInfo;
  members?: GroupMember[];
  onRefresh?: () => void;
}

export function GroupDetail_SettingScreen({ groupData, members, onRefresh }: Props) {

  const handleUpdateGroup = async (payload: { name?: string; status?: 'active' | 'closed' }) => {
    if (!groupData?.id) return;

    try {
      await updateGroupApi(groupData.id, payload as any);
      
      Alert.alert("Thành công", "Thông tin nhóm đã được cập nhật.");
      
      if (onRefresh) onRefresh();
      
    } catch (err: any) {
      const errorMsg = err.response?.data?.message || "Bạn không có quyền chỉnh sửa nhóm này.";
      Alert.alert("Lỗi cập nhật", errorMsg);
      throw err; 
    }
  };

  const handleLeaveGroup = () => {
    Alert.alert(
      "Rời khỏi nhóm", 
      "Bạn có chắc chắn muốn rời khỏi nhóm này không?", 
      [
        { text: "Hủy", style: "cancel" },
        { 
          text: "Rời nhóm", 
          style: "destructive", 
          onPress: () => console.log("User left group") 
        }
      ]
    );
  };

  return (
    <GroupDetail_SettingsTemplate
      groupData={groupData}
      members={members}
      onLeave={handleLeaveGroup}
      onUpdateGroup={handleUpdateGroup} 
      onNavigate={(name) => console.log("Điều hướng tới:", name)}
    />
  );
}