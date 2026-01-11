import React, { useState } from 'react';
import { 
  ScrollView, 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  Modal, 
  TextInput, 
  Alert 
} from 'react-native';
import { Text } from '../atoms/Text/Text';
import { GroupInfo, GroupMember } from '../../services/api/group.api';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';

interface Props {
  groupData?: GroupInfo;
  members?: GroupMember[];
  onLeave: () => void;
  // Sửa từ status?: string thành kiểu cụ thể này:
  onUpdateGroup: (payload: { name?: string; status?: 'active' | 'closed' }) => Promise<void>; 
  onNavigate: (name: string) => void;
}

export function GroupDetail_SettingsTemplate({ 
  groupData, 
  members, 
  onLeave, 
  onUpdateGroup,
  onNavigate 
}: Props) {
  const [isEditModal, setIsEditModal] = useState(false);
  const [newName, setNewName] = useState(groupData?.name || "");

  const handleSaveName = async () => {
    if (newName.trim() === "") return;
    await onUpdateGroup({ name: newName });
    setIsEditModal(false);
  };

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* 1. Group Profile Header - Gradient như ảnh mẫu */}
      <View style={styles.groupHeaderCard}>
        <LinearGradient
          colors={['#818cf8', '#c084fc']}
          style={styles.groupAvatar}
        >
          <MaterialCommunityIcons name="airplane" size={32} color="white" />
        </LinearGradient>
        <View style={styles.groupInfoText}>
          <Text style={styles.groupNameText}>{groupData?.name || "Da Lat Trip"}</Text>
          <Text style={styles.groupDate}>Created on Jan 1, 2026</Text>
        </View>
      </View>

      <TouchableOpacity 
        style={styles.editBtn} 
        onPress={() => {
          setNewName(groupData?.name || "");
          setIsEditModal(true);
        }}
      >
        <Text style={styles.editBtnText}>Edit Group Info</Text>
      </TouchableOpacity>

      {/* 2. Members Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Members ({members?.length})</Text>
        <TouchableOpacity onPress={() => onNavigate('AddMember')}>
          <Text style={styles.addMemberText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.whiteCard}>
        {members?.map((member, index) => (
          <View key={member.user_id} style={[styles.memberRow, index !== 0 && styles.borderTop]}>
            <View style={[styles.avatarCircle, { backgroundColor: member.role === 'owner' ? '#0ea5e9' : '#f472b6' }]}>
              <Text style={styles.avatarInitial}>{member.full_name.charAt(0)}</Text>
            </View>
            <View style={styles.memberMeta}>
              <Text style={styles.memberName}>{member.full_name}</Text>
              <Text style={styles.memberRole}>{member.role === 'owner' ? 'Admin' : 'Member'}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* 3. Settings Menu Section */}
      <View style={[styles.whiteCard, { marginTop: 24 }]}>
        <MenuRow icon="bell-outline" label="Notifications" />
        <MenuRow icon="currency-usd" label="Currency" value={groupData?.currency || "VND"} />
        <MenuRow icon="file-export-outline" label="Export Data" />
        <MenuRow icon="information-outline" label="About & Help" isLast />
      </View>

      {/* 4. Dangerous Actions */}
      <TouchableOpacity style={styles.leaveBtn} onPress={onLeave}>
        <Text style={styles.leaveBtnText}>Leave Group</Text>
      </TouchableOpacity>

      {/* Modal Chỉnh sửa tên nhóm */}
      <Modal visible={isEditModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Edit Group Name</Text>
            <TextInput
              style={styles.input}
              value={newName}
              onChangeText={setNewName}
              placeholder="Enter new group name"
              placeholderTextColor="#94a3b8"
            />
            <View style={styles.modalActions}>
              <TouchableOpacity onPress={() => setIsEditModal(false)} style={styles.btnCancel}>
                <Text style={{color: '#64748b', fontWeight: '600'}}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={handleSaveName} style={styles.btnSave}>
                <Text style={{color: 'white', fontWeight: '600'}}>Save Changes</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

// Sub-component cho hàng Menu
const MenuRow = ({ icon, label, value, isLast }: any) => (
  <TouchableOpacity style={[styles.menuItem, !isLast && styles.borderTop]}>
    <View style={styles.menuLeft}>
      <MaterialCommunityIcons name={icon} size={22} color="#1e293b" />
      <Text style={styles.menuLabelText}>{label}</Text>
    </View>
    <View style={styles.menuRight}>
      {value && <Text style={styles.menuValueText}>{value}</Text>}
      <MaterialCommunityIcons name="chevron-right" size={20} color="#cbd5e1" />
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC', paddingHorizontal: 16 },
  
  // Profile Header
  groupHeaderCard: { flexDirection: 'row', alignItems: 'center', marginTop: 20, marginBottom: 16 },
  groupAvatar: { width: 64, height: 64, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  groupInfoText: { marginLeft: 16 },
  groupNameText: { fontSize: 20, fontWeight: '800', color: '#1e293b' },
  groupDate: { fontSize: 13, color: '#94a3b8', marginTop: 2 },
  
  editBtn: { backgroundColor: '#F1F5F9', paddingVertical: 12, borderRadius: 12, alignItems: 'center', marginBottom: 24 },
  editBtnText: { color: '#1e293b', fontWeight: '700', fontSize: 14 },

  // Sections
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#64748b', textTransform: 'uppercase' },
  addMemberText: { color: '#3b82f6', fontWeight: '700' },

  // White Cards (Common)
  whiteCard: { backgroundColor: '#FFFFFF', borderRadius: 20, paddingHorizontal: 16, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.04, shadowRadius: 8, elevation: 2 },
  
  // Member Rows
  memberRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  avatarCircle: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  avatarInitial: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  memberMeta: { marginLeft: 12 },
  memberName: { fontSize: 15, fontWeight: '700', color: '#1e293b' },
  memberRole: { fontSize: 12, color: '#94a3b8' },

  // Menu Rows
  menuItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 16 },
  menuLeft: { flexDirection: 'row', alignItems: 'center' },
  menuLabelText: { marginLeft: 12, fontSize: 15, fontWeight: '600', color: '#1e293b' },
  menuRight: { flexDirection: 'row', alignItems: 'center' },
  menuValueText: { marginRight: 6, color: '#64748b', fontWeight: '600' },

  borderTop: { borderTopWidth: 1, borderTopColor: '#F1F5F9' },

  // Leave Group
  leaveBtn: { backgroundColor: '#FEF2F2', marginTop: 30, paddingVertical: 16, borderRadius: 16, alignItems: 'center', borderWidth: 1, borderColor: '#FEE2E2' },
  leaveBtnText: { color: '#EF4444', fontWeight: '800', fontSize: 15 },

  // Modal Styles
  modalContainer: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: 'white', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 40 },
  modalHeader: { fontSize: 18, fontWeight: '800', color: '#1e293b', marginBottom: 16 },
  input: { backgroundColor: '#F1F5F9', borderRadius: 12, padding: 16, fontSize: 16, color: '#1e293b', marginBottom: 24 },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center' },
  btnCancel: { marginRight: 20 },
  btnSave: { backgroundColor: '#3b82f6', paddingHorizontal: 20, paddingVertical: 12, borderRadius: 10 },
});