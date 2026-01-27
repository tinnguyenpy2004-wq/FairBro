// components/templates/ClaimMemberTemplate.tsx
import React, { useState } from "react";
import {
  View,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  TextInput,
} from "react-native";
import { Text } from "@/components/atoms/Text/Text";

interface ClaimMemberTemplateProps {
  loading: boolean;
  tempMembers: Array<{
    user_id: string;
    full_name: string;
    role: string;
    joined_at: string;
  }>;
  onClaim: (userId: string) => void;
  currentUserMember?: {
    user_id: string;
    full_name: string;
    is_guest: boolean;
  } | null;
  onClaimSelf: (fullName: string) => void;
  onEnterGroup: () => void;
}

export default function ClaimMemberTemplate({
  loading,
  tempMembers,
  onClaim,
  currentUserMember,
  onClaimSelf,
  onEnterGroup,
}: ClaimMemberTemplateProps) {
  const [fullName, setFullName] = useState(currentUserMember?.full_name || "");
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bạn là ai trong nhóm?</Text>

      {currentUserMember && (
        <View style={styles.selfClaimContainer}>
          <Text style={styles.selfClaimTitle}>Xác nhận thông tin của bạn</Text>
          <TextInput
            value={fullName}
            onChangeText={setFullName}
            placeholder="Nhập tên đầy đủ"
            style={styles.input}
          />
          <TouchableOpacity
            onPress={() => onClaimSelf(fullName)}
            style={[styles.selfClaimButton, !fullName.trim() && styles.disabledButton]}
            disabled={!fullName.trim()}
          >
            <Text style={styles.selfClaimButtonText}>Xác nhận</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#3b82f6" />
          <Text style={styles.loadingText}>Đang tải danh sách...</Text>
        </View>
      ) : tempMembers.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>
            Không tìm thấy thành viên tạm cần xác nhận.
          </Text>
          <Text style={styles.emptySubText}>
            Có thể bạn đã được xác nhận thành công trước đó, hoặc không có thành viên tạm nào khác trong nhóm.
          </Text>
          <TouchableOpacity onPress={onEnterGroup} style={styles.enterButton}>
            <Text style={styles.enterButtonText}>Vào nhóm</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView style={styles.listContainer}>
          {tempMembers.map((member) => (
            <TouchableOpacity
              key={member.user_id}
              onPress={() => onClaim(member.user_id)}
              style={styles.memberCard}
              activeOpacity={0.8}
            >
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.full_name}</Text>
                <Text style={styles.memberDetails}>
                  {member.role} • Tham gia: {new Date(member.joined_at).toLocaleDateString("vi-VN")}
                </Text>
              </View>
              <View style={styles.claimButton}>
                <Text style={styles.claimButtonText}>Đây là tôi</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#f9fafb",
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 32,
    textAlign: "center",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#64748b",
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "600",
    color: "#475569",
    textAlign: "center",
    marginBottom: 12,
  },
  emptySubText: {
    fontSize: 15,
    color: "#94a3b8",
    textAlign: "center",
    lineHeight: 22,
  },
  listContainer: {
    flex: 1,
  },
  memberCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 4,
  },
  memberDetails: {
    fontSize: 14,
    color: "#64748b",
  },
  claimButton: {
    backgroundColor: "#3b82f6",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  claimButtonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 14,
  },
  selfClaimContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },
  selfClaimTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#d1d5db",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
  },
  selfClaimButton: {
    backgroundColor: "#3b82f6",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
  },
  disabledButton: {
    backgroundColor: "#d1d5db",
  },
  selfClaimButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
  welcomeContainer: {
    backgroundColor: "#ffffff",
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#0f172a",
    marginBottom: 16,
    textAlign: "center",
  },
  enterButton: {
    backgroundColor: "#3b82f6",
    borderRadius: 8,
    padding: 12,
    alignItems: "center",
    minWidth: 120,
  },
  enterButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});