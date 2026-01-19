import React from "react";
import {
  ScrollView,
  View,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Text } from "@/components/atoms/Text/Text";
import { GroupInfo, GroupMember } from "@/services/api/group.api";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";


interface Props {
  groupData?: GroupInfo;
  members?: GroupMember[];

  canEdit: boolean;

  // ===== Edit name =====
  isEditModal: boolean;
  newName: string;
  saving: boolean;
  onChangeName: (v: string) => void;
  onOpenEdit: () => void;
  onCloseEdit: () => void;
  onSaveName: () => void;

  // ===== Invite =====
  inviteLink: string | null;
  onShowInvite: () => void;
  onRegenerateInvite: () => void;

  // ===== Others =====
  onLeave: () => void;
  onNavigate: (name: string) => void;
  onCopyInvite: () => void;
  canDelete: boolean;
  onDeleteGroup: () => void;

}

export function GroupDetail_SettingsTemplate({
  groupData,
  members,
  canEdit,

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
  canDelete,
  onDeleteGroup
}: Props) {
  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* ===== GROUP HEADER ===== */}
      <View style={styles.groupHeaderCard}>
        <LinearGradient
          colors={["#818cf8", "#c084fc"]}
          style={styles.groupAvatar}
        >
          <MaterialCommunityIcons name="account-group" size={32} color="white" />
        </LinearGradient>

        <View style={styles.groupInfoText}>
          <Text style={styles.groupNameText}>
            {groupData?.name || "Group name"}
          </Text>
          <Text style={styles.groupDate}>Group settings</Text>
        </View>
      </View>

      {/* ===== EDIT GROUP ===== */}
      {canEdit && (
        <TouchableOpacity style={styles.editBtn} onPress={onOpenEdit}>
          <Text style={styles.editBtnText}>Edit group info</Text>
        </TouchableOpacity>
      )}

      {/* ===== MEMBERS ===== */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          Members ({members?.length || 0})
        </Text>
      </View>

      <View style={styles.whiteCard}>
        {members?.map((m, idx) => (
          <View
            key={m.user.id}
            style={[styles.memberRow, idx !== 0 && styles.borderTop]}
          >
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarInitial}>
                {m.user.name.charAt(0)}
              </Text>
            </View>

            <View style={styles.memberMeta}>
              <Text style={styles.memberName}>{m.user.name}</Text>
              <Text style={styles.memberRole}>
                {m.role === "owner" ? "Admin" : "Member"}
              </Text>
            </View>
          </View>
        ))}
      </View>

      {/* ===== INVITE ===== */}
      {canEdit && (
        <View style={[styles.whiteCard, { marginTop: 24 }]}>
          <Text style={styles.sectionTitle}>Invite members</Text>

          {inviteLink ? (
            <>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center" }}
                onPress={onCopyInvite}   // ✅ ĐÚNG
              >
                <Text style={[styles.inviteLink, { flex: 1 }]}>
                  {inviteLink}
                </Text>
                <MaterialCommunityIcons
                  name="content-copy"
                  size={18}
                  color="#2563eb"
                />
              </TouchableOpacity>




              <TouchableOpacity
                style={styles.regenerateBtn}
                onPress={onRegenerateInvite}
              >
                <Text style={styles.regenerateText}>Regenerate invite link</Text>
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity style={styles.createBtn} onPress={onShowInvite}>
              <Text style={styles.createText}>Create invite link</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* ===== LEAVE ===== */}
      {/* LEAVE GROUP */}
      <TouchableOpacity style={styles.leaveRow}>
        <Text style={styles.leaveText}>Rời nhóm</Text>
      </TouchableOpacity>

      {/* DELETE GROUP – OWNER ONLY */}
      {canDelete && (
        <TouchableOpacity
          style={styles.deleteRow}
          onPress={onDeleteGroup}
        >
          <Text style={styles.deleteText}>Xóa nhóm</Text>
        </TouchableOpacity>
      )}


      {/* ===== EDIT MODAL ===== */}
      <Modal visible={isEditModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalHeader}>Edit group name</Text>

            <TextInput
              value={newName}
              onChangeText={onChangeName}
              style={styles.input}
              placeholder="Enter group name"
              placeholderTextColor="#94a3b8"
            />

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={onCloseEdit}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={onSaveName}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="white" />
                ) : (
                  <Text style={styles.saveText}>Save</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    paddingHorizontal: 16,
  },

  groupHeaderCard: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 16,
  },
  groupAvatar: {
    width: 64,
    height: 64,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  groupInfoText: { marginLeft: 16 },
  groupNameText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1e293b",
  },
  groupDate: { fontSize: 13, color: "#94a3b8" },

  editBtn: {
    backgroundColor: "#F1F5F9",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 24,
  },
  editBtnText: { fontWeight: "700" },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "700",
    color: "#64748b",
    textTransform: "uppercase",
  },
  addMemberText: { color: "#3b82f6", fontWeight: "700" },

  whiteCard: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 16,
  },

  memberRow: { flexDirection: "row", paddingVertical: 14 },
  avatarCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#6366f1",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { color: "white", fontWeight: "800" },
  memberMeta: { marginLeft: 12 },
  memberName: { fontWeight: "700" },
  memberRole: { fontSize: 12, color: "#94a3b8" },

  borderTop: { borderTopWidth: 1, borderTopColor: "#F1F5F9" },

  inviteLink: {
    marginTop: 12,
    marginBottom: 12,
    color: "#2563eb",
    fontWeight: "600",
  },
  createBtn: {
    marginTop: 12,
    backgroundColor: "#3b82f6",
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: "center",
  },
  createText: { color: "white", fontWeight: "700" },
  regenerateBtn: { alignItems: "center" },
  regenerateText: { color: "#ef4444", fontWeight: "700" },

  leaveBtn: {
    marginTop: 32,
    paddingVertical: 16,
    borderRadius: 16,
    backgroundColor: "#FEF2F2",
    alignItems: "center",
  },
  leaveBtnText: { color: "#ef4444", fontWeight: "800" },

  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "white",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
  },
  modalHeader: { fontSize: 18, fontWeight: "800", marginBottom: 16 },
  input: {
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 14,
    marginBottom: 20,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  cancelText: { marginRight: 20, fontWeight: "600" },
  saveBtn: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  saveText: { color: "white", fontWeight: "700" },
  leaveRow: {
  paddingVertical: 14,
  alignItems: "center",
  borderTopWidth: 1,
  borderColor: "#E5E7EB",
},

leaveText: {
  color: "#DC2626",
  fontWeight: "600",
},

deleteRow: {
  paddingVertical: 14,
  alignItems: "center",
  borderTopWidth: 1,
  borderColor: "#FCA5A5",
  backgroundColor: "#FEF2F2",
},

deleteText: {
  color: "#B91C1C",
  fontWeight: "700",
},

});
