import React, { useState } from 'react';
import QRCode from 'react-native-qrcode-svg';
import { 
  ScrollView, 
  View, 
  TouchableOpacity, 
  Modal,
  TextInput,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Text } from '../atoms/Text/Text';
import { GroupInfo, GroupMember } from '../../services/api/group.api';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Ionicons } from "@expo/vector-icons";
import { ColorSchemeName } from "react-native";
import { Language } from "@/i18n/translations";
import { GoogleIcon } from "@/components/atoms/Icons/GoogleIcon";
import * as Linking from 'expo-linking';
import { LinearGradient } from 'expo-linear-gradient';
import { useLanguageStore } from '@/services/store/language.store';
import { useColorScheme } from 'nativewind';
import { useAuthStore } from '@/services/store/auth.store';
import { NativeSyntheticEvent, TextInputSubmitEditingEventData, TextInputFocusEventData } from 'react-native';
interface Props {
  groupData?: GroupInfo;
  members?: GroupMember[];
  currentUserId? :string;
  // Permissions
  canEdit: boolean;
  canDelete: boolean;

  // Edit Name
  isEditModal: boolean;
  newName: string;
  saving: boolean;
  onChangeName: (v: string) => void;
  onOpenEdit: () => void;
  onCloseEdit: () => void;
  onSaveName: () => void;

  // Invite
  inviteLink: string | null;
  onShowInvite: () => void;
  onRegenerateInvite: () => void;
  onCopyInvite: () => void;

  // Actions
  onLeave: () => void;
  onDeleteGroup: () => void;
  onNavigate: (name: string) => void;

  onUpdateMemberName: (memberId: string, newName: string) => void;
  onDeleteMember: (memberId: string) => void;
  isAdding: boolean;
  onToggleAdd: () => void;
  onConfirmAdd: (name: string) => void;

  // UGC
  onReportMember?: (memberId: string) => void;
  onBlockMember?: (memberId: string) => void;
}

export function GroupDetail_SettingsTemplate({ 
  groupData, 
  members, 
  canEdit,
  canDelete,

  isEditModal,
  newName,
  saving,
  onChangeName,
  onOpenEdit,
  onCloseEdit,
  onSaveName,

  inviteLink,
  onShowInvite,
  onRegenerateInvite,
  onCopyInvite,

  onLeave, 
  onDeleteGroup,
  onNavigate ,
  onDeleteMember,
  onUpdateMemberName,
  isAdding, 
  onConfirmAdd,
  onToggleAdd,
  onReportMember,
  onBlockMember
}: Props) {
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const currentUser = useAuthStore((s) => s.user);
  // Icon colors
  const menuIconColor = isDark ? "#E2E8F0" : "#1E293B"; // slate-200 : slate-800
  const chevronColor = isDark ? "#64748B" : "#cbd5e1"; // slate-500 : slate-300
  
  const [showQR, setShowQR] = useState(false);

  return (
    <ScrollView className="flex-1 bg-slate-50 dark:bg-slate-900 px-4" showsVerticalScrollIndicator={false}>
      
      {/* 1. Group Profile Header  */}
      <View className="flex-row items-center mt-6 mb-4">
        <LinearGradient
          colors={['#818cf8', '#c084fc']}
          className="w-16 h-16 rounded-2xl justify-center items-center"
        >
          <MaterialCommunityIcons name="account-group" size={32} color="white" />
        </LinearGradient>
        <View className="ml-4 flex-1">
          <Text className="text-xl font-extrabold text-slate-900 dark:text-white">
            {groupData?.name || "Group Name"}
          </Text>
          <Text className="text-slate-400 text-xs mt-1">
             {t.group_settings.created_on} Jan 1, 2026
          </Text>
        </View>
      </View>

      {/* Edit Button */}
      {canEdit && (
        <TouchableOpacity 
            className="bg-slate-100 dark:bg-slate-800 py-3 rounded-xl items-center mb-6"
            onPress={onOpenEdit}
        >
            <Text className="text-slate-800 dark:text-slate-200 font-bold text-sm">{t.group_settings.edit_group}</Text>
        </TouchableOpacity>
      )}

      {/* 2. Members Section */}
      <View className="flex-row justify-between items-center mb-3">
        <Text className="text-slate-900 dark:text-white font-bold text-base">
          {t.groups.members} ({members?.length})
        </Text>
        <TouchableOpacity onPress={onToggleAdd}>
          <Text className="text-blue-500 font-bold">+ {t.group_detail.add_member}</Text>
        </TouchableOpacity>
      </View>

      <View className="bg-white dark:bg-slate-800 rounded-3xl px-4 shadow-sm mb-6">
        {members?.map((member, index) => (
          <View 
            key={member.user.id} 
            className={`flex-row items-center py-3.5 ${index !== 0 ? 'border-t border-slate-100 dark:border-slate-700' : ''}`}
            style={{ opacity: !member.is_active ? 0.5 : 1 }}
          >
            {/* Avatar */}
            <View className={`w-10 h-10 rounded-full justify-center items-center ${member.role === 'owner' ? 'bg-sky-500' : 'bg-pink-400'}`}>
              <Text className="text-white font-bold text-sm">{member.user.name.charAt(0)}</Text>
            </View>

            {/* Name Input & Role */}
            <View className="ml-3 flex-1">
              <TextInput
                className="text-slate-800 dark:text-slate-100 font-bold text-sm p-0"
                defaultValue={member.user.name}
                onBlur={(e: any) => onUpdateMemberName(member.user.id, e.nativeEvent.text)}
                placeholder="Tên thành viên..."
                placeholderTextColor="#94a3b8"
                editable={member.is_active}
              />
              <View className="flex-row items-center mt-1">
                <Text className="text-slate-400 text-xs mr-2">
                  {member.role === 'owner' ? t.common?.admin || "Admin" : t.common?.member || "Member"}
                </Text>
                {!member.is_active && (
                  <View className="bg-slate-200 dark:bg-slate-700 px-2 py-0.5 rounded-full">
                    <Text className="text-xs text-slate-500 dark:text-slate-400">Đã rời đi</Text>
                  </View>
                )}
              </View>
            </View>

            {/* Delete, Report, Block Actions */}
            <View className="flex-row items-center gap-2">
              {/* Report User */}
              {member.user.id !== currentUser?.id && onReportMember && (
                 <TouchableOpacity onPress={() => onReportMember(member.user.id)}>
                   <MaterialCommunityIcons name="alert-octagon-outline" size={22} color="#f59e0b" />
                 </TouchableOpacity>
              )}
              
              {/* Block User */}
              {member.user.id !== currentUser?.id && onBlockMember && (
                 <TouchableOpacity onPress={() => onBlockMember(member.user.id)}>
                   <MaterialCommunityIcons name="cancel" size={22} color="#94a3b8" />
                 </TouchableOpacity>
              )}

              {/* Delete Member */}
              {canEdit && member.is_active && member.user.id !== currentUser?.id && (
                <TouchableOpacity onPress={() => onDeleteMember(member.user.id)}>
                  <MaterialCommunityIcons name="minus-circle-outline" size={22} color="#ef4444" />
                </TouchableOpacity>
              )}
            </View>
          </View>
        ))}
        {isAdding && (
    <View className="flex-row items-center py-3.5 border-t border-slate-100 dark:border-slate-700">
      <View className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-600 justify-center items-center">
        <MaterialCommunityIcons name="account-plus" size={20} color="gray" />
      </View>
      <View className="ml-3 flex-1">
        <TextInput
          className="text-slate-800 dark:text-slate-100 font-bold text-sm p-0"
          placeholder="Nhập tên thành viên mới..."
          autoFocus
          returnKeyType="done"
          // Sử dụng đúng type cho Submit
          onSubmitEditing={(e: any) => onConfirmAdd(e.nativeEvent.text)}
          onBlur={(e: any) => onConfirmAdd(e.nativeEvent.text)}
                />
      </View>
    </View>
  )}
      </View>
        
      {/* 3. Invite Section */}
      {canEdit && (
        <View className="bg-white dark:bg-slate-800 rounded-3xl px-4 py-4 mb-6 shadow-sm">
            <Text className="text-slate-900 dark:text-white font-bold text-base mb-3">
                {t.group_settings.invite_members}
            </Text>

            {inviteLink ? (
                <>
                    <View className="flex-row gap-3 justify-center mb-3">
                        <TouchableOpacity 
                            className="flex-1 bg-slate-50 dark:bg-slate-700 p-3 rounded-xl flex-row items-center justify-between"
                            onPress={onCopyInvite}
                        >
                             <Text className="flex-1 text-blue-600 dark:text-blue-400 font-semibold mr-2" numberOfLines={1}>
                                {inviteLink}
                            </Text>
                            <MaterialCommunityIcons name="content-copy" size={20} color="#3b82f6" />
                        </TouchableOpacity>
                        
                         <TouchableOpacity 
                            className="bg-slate-50 dark:bg-slate-700 p-3 rounded-xl justify-center items-center"
                            onPress={() => setShowQR(true)}
                        >
                            <MaterialCommunityIcons name="qrcode" size={24} color="#3b82f6" />
                        </TouchableOpacity>
                    </View>
                    
                    <TouchableOpacity onPress={onRegenerateInvite} className="items-center py-2">
                        <Text className="text-red-500 font-bold text-xs">{t.group_settings.regenerate_invite}</Text>
                    </TouchableOpacity>
                </>
            ) : (
                <TouchableOpacity 
                    className="bg-blue-500 py-3 rounded-xl items-center"
                    onPress={onShowInvite}
                >
                    <Text className="text-white font-bold">{t.group_settings.create_invite}</Text>
                </TouchableOpacity>
            )}
        </View>
      )}
      
      {/* 4. Settings Menu Section */}
      <View className="bg-white dark:bg-slate-800 rounded-3xl px-4 mb-6 shadow-sm">
        <MenuRow 
          icon="bell-outline" 
          label={t.group_settings.notifications} 
          iconColor={menuIconColor}
          chevronColor={chevronColor}
        />
        <MenuRow 
          icon="currency-usd" 
          label={t.group_settings.currency} 
          value={groupData?.currency || "VND"} 
          iconColor={menuIconColor}
          chevronColor={chevronColor}
        />
        <MenuRow 
          icon="file-export-outline" 
          label={t.group_settings.export_data} 
          iconColor={menuIconColor}
          chevronColor={chevronColor}
        />
        <MenuRow 
          icon="information-outline" 
          label={t.group_settings.about} 
          iconColor={menuIconColor}
          chevronColor={chevronColor}
        />
        <MenuRow 
          icon="file-document-outline" 
          label={t.settings?.tos || "Terms of Service"} 
          isLast 
          iconColor={menuIconColor}
          chevronColor={chevronColor}
          onPress={() => Linking.openURL("https://www.notion.so/i-u-kho-n-D-ch-v-c-a-FairBro-Terms-of-Service-32593b6ce95280a4a2c3dfd5d3885d4b")}
        />
      </View>

      {/* 5. Dangerous Actions */}
      <View className="mb-10">
        <TouchableOpacity 
            className="bg-red-50 dark:bg-red-900/20 py-4 rounded-2xl items-center border border-red-100 dark:border-red-900/30 mb-4"
            onPress={onLeave}
        >
            <Text className="text-red-500 font-extrabold text-sm">{t.group_settings.leave_group}</Text>
        </TouchableOpacity>

        {canDelete && (
             <TouchableOpacity 
                className="bg-red-100 dark:bg-red-900/40 py-4 rounded-2xl items-center border border-red-200 dark:border-red-800"
                onPress={onDeleteGroup}
            >
                <Text className="text-red-700 dark:text-red-400 font-extrabold text-sm">{t.group_settings.delete_group}</Text>
            </TouchableOpacity>
        )}
      </View>

      {/* Modal Chỉnh sửa tên nhóm */}
      <Modal visible={isEditModal} transparent animationType="slide">
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white dark:bg-slate-800 rounded-t-3xl p-6 pb-10">
            <Text className="text-xl font-bold text-slate-900 dark:text-white mb-4">{t.group_settings.edit_group}</Text>
            <TextInput
              className="bg-slate-100 dark:bg-slate-700 rounded-xl p-4 text-base text-slate-900 dark:text-white mb-6"
              value={newName}
              onChangeText={onChangeName}
              placeholder="Enter new group name"
              placeholderTextColor="#94a3b8"
            />
            <View className="flex-row justify-end items-center gap-5">
              <TouchableOpacity onPress={onCloseEdit}>
                <Text className="text-slate-500 dark:text-slate-400 font-bold">{t.group_settings.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onSaveName} disabled={saving} className="bg-blue-500 px-5 py-3 rounded-xl min-w-[80px] items-center">
                {saving ? (
                    <ActivityIndicator color="white" size="small" />
                ) : (
                    <Text className="text-white font-bold">{t.group_settings.save}</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* QR Code Modal */}
      <Modal visible={showQR} transparent animationType="fade">
        <TouchableOpacity 
            style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'center', alignItems: 'center' }}
            activeOpacity={1}
            onPress={() => setShowQR(false)}
        >
            <View style={{ backgroundColor: 'white', padding: 24, borderRadius: 16, alignItems: 'center' }}>
                <Text style={{ fontSize: 18, fontWeight: 'bold', marginBottom: 16, color: 'black' }}>{t.groups.join_desc || "Scan to Join"}</Text>
                <View style={{ padding: 10, backgroundColor: 'white' }}>
                    <QRCode 
                        value={inviteLink || "error"}
                        size={200}
                    />
                </View>
                <Text style={{ marginTop: 16, color: '#64748B' }}>{groupData?.name}</Text>
            </View>
        </TouchableOpacity>
      </Modal>

      <View className="h-12" />
    </ScrollView>
  );
}

// Sub-component cho hàng Menu
const MenuRow = ({ icon, label, value, isLast, iconColor, chevronColor, onPress }: any) => (
  <TouchableOpacity 
    className={`flex-row justify-between items-center py-4 ${!isLast ? 'border-t-0 border-b border-slate-100 dark:border-slate-700' : ''}`}
    onPress={onPress}
  >
    <View className="flex-row items-center">
      <MaterialCommunityIcons name={icon} size={22} color={iconColor} />
      <Text className="ml-3 text-sm font-semibold text-slate-800 dark:text-slate-200">{label}</Text>
    </View>
    <View className="flex-row items-center">
      {value && <Text className="mr-2 text-slate-500 font-semibold">{value}</Text>}
      <MaterialCommunityIcons name="chevron-right" size={20} color={chevronColor} />
    </View>
  </TouchableOpacity>
);
