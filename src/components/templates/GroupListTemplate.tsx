// src/components/templates/GroupListTemplate.tsx
import React from "react";
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Modal,
} from "react-native";
import { Group } from "@/services/api/group.api";
import { GroupList } from "@/components/organisms/GroupList/GroupList";
import { Text } from "@/components/atoms/Text/Text";
import { MaterialCommunityIcons } from "@expo/vector-icons";

interface Props {
  groups: Group[];
  totalBalance: number;
  keyword: string;
  onChangeKeyword: (v: string) => void;

  // join group
  onPressAdd: () => void;
  showJoinModal: boolean;
  inviteCode: string;
  onChangeInviteCode: (v: string) => void;
  onCloseJoin: () => void;
  onJoinGroup: () => void;
}

export const GroupListTemplate: React.FC<Props> = ({
  groups,
  totalBalance,
  keyword,
  onChangeKeyword,
  onPressAdd,
  showJoinModal,
  inviteCode,
  onChangeInviteCode,
  onCloseJoin,
  onJoinGroup,
}) => {
  const isPositive = totalBalance >= 0;

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <Text style={styles.title}>Nhóm của tôi</Text>
        <TouchableOpacity style={styles.addButton} onPress={onPressAdd}>
          <MaterialCommunityIcons name="plus" size={22} color="#0F172A" />
        </TouchableOpacity>
      </View>

      {/* OVERVIEW */}
      <View style={styles.card}>
        <Text style={styles.label}>Tổng quan tài chính</Text>
        <Text
          style={[
            styles.amount,
            { color: isPositive ? "#22C55E" : "#EF4444" },
          ]}
        >
          {(totalBalance / 1000).toFixed(0)}k VND
        </Text>
      </View>

      {/* SEARCH */}
      <View style={styles.searchRow}>
        <MaterialCommunityIcons name="magnify" size={20} color="#94A3B8" />
        <TextInput
          placeholder="Tìm nhóm..."
          value={keyword}
          onChangeText={onChangeKeyword}
          style={styles.searchInput}
        />
      </View>

      <GroupList groups={groups} />

      {/* 🔥 JOIN MODAL */}
      <Modal visible={showJoinModal} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Tham gia nhóm</Text>

            <TextInput
              placeholder="Nhập mã hoặc link mời"
              value={inviteCode}
              onChangeText={onChangeInviteCode}
              style={styles.modalInput}
              autoCapitalize="characters"
            />

            <TouchableOpacity style={styles.joinBtn} onPress={onJoinGroup}>
              <Text style={styles.joinText}>Tham gia</Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={onCloseJoin}>
              <Text style={styles.closeText}>Đóng</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8FAFC", padding: 16 },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 28, fontWeight: "800" },

  addButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 16,
    marginVertical: 12,
  },
  label: { color: "#64748B" },
  amount: { fontSize: 28, fontWeight: "800" },

  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 42,
    marginBottom: 10,
  },
  searchInput: { flex: 1, marginLeft: 8 },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalCard: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: { fontSize: 18, fontWeight: "800", marginBottom: 12 },
  modalInput: {
    backgroundColor: "#F1F5F9",
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
  },
  joinBtn: {
    backgroundColor: "#3B82F6",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  joinText: { color: "white", fontWeight: "700" },
  closeText: {
    textAlign: "center",
    marginTop: 14,
    color: "#64748B",
  },
  
});
