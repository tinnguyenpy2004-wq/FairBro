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

import { GroupMember } from "@/domain/models/Group";

interface ClaimMemberTemplateProps {
  loading: boolean;
  tempMembers: GroupMember[];
  onClaim: (userId: string) => void;
  currentUserMember?: GroupMember | null;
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
  const [fullName, setFullName] = useState(currentUserMember?.user.name || "");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tham gia nhóm</Text>

      {/* Phần 1: Xác nhận tên của chính mình */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Tên hiển thị của bạn</Text>
        <Text style={styles.sectionDesc}>
          Tên này sẽ được mọi người trong nhóm nhìn thấy.
        </Text>
        <TextInput
          value={fullName}
          onChangeText={setFullName}
          placeholder="Nhập tên của bạn"
          style={styles.input}
        />
        <TouchableOpacity
          onPress={() => onClaimSelf(fullName)}
          style={[styles.primaryButton, !fullName.trim() && styles.disabledButton]}
          disabled={!fullName.trim()}
        >
          <Text style={styles.primaryButtonText}>Xác nhận & Vào nhóm</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dividerContainer}>
        <View style={styles.divider} />
        <Text style={styles.dividerText}>HOẶC CHỌN THÀNH VIÊN CÓ SẴN</Text>
        <View style={styles.divider} />
      </View>

      {/* Phần 2: Danh sách thành viên tạm để claim */}
      <View style={[styles.section, { flex: 1 }]}>
        <Text style={styles.sectionTitle}>Bạn đã có tên trong danh sách?</Text>
        <Text style={styles.sectionDesc}>
          Nếu trưởng nhóm đã tạo sẵn tên cho bạn, hãy chọn bên dưới:
        </Text>

        {loading ? (
          <View style={styles.center}>
            <ActivityIndicator size="small" color="#3b82f6" />
          </View>
        ) : tempMembers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Không tìm thấy thành viên trùng khớp</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.listContainer}
            showsVerticalScrollIndicator={false}
          >
            {tempMembers.map((member) => (
              <TouchableOpacity
                key={member.user.id}
                onPress={() => onClaim(member.user.id)}
                style={styles.memberCard}
                activeOpacity={0.7}
              >
                <View style={styles.memberInfo}>
                  <Text style={styles.memberName}>{member.user.name}</Text>
                  <Text style={styles.memberRole}>Thành viên khách</Text>
                </View>
                <View style={styles.claimBadge}>
                  <Text style={styles.claimBadgeText}>Đây là tôi</Text>
                </View>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: "#f8fafc",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#0f172a",
    marginBottom: 32,
    textAlign: "center",
  },
  section: {
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 8,
  },
  sectionDesc: {
    fontSize: 14,
    color: "#64748b",
    marginBottom: 20,
    lineHeight: 20,
  },
  input: {
    backgroundColor: "#f1f5f9",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: "#0f172a",
    marginBottom: 16,
  },
  primaryButton: {
    backgroundColor: "#3b82f6",
    borderRadius: 12,
    padding: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
  disabledButton: {
    backgroundColor: "#94a3b8",
  },
  dividerContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 24,
    paddingHorizontal: 8,
  },
  divider: {
    flex: 1,
    height: 1,
    backgroundColor: "#e2e8f0",
  },
  dividerText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#94a3b8",
    marginHorizontal: 16,
    letterSpacing: 1,
  },
  center: {
    padding: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    padding: 20,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    color: "#94a3b8",
    fontStyle: "italic",
  },
  listContainer: {
    marginTop: 8,
  },
  memberCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#334155",
  },
  memberRole: {
    fontSize: 13,
    color: "#94a3b8",
    marginTop: 2,
  },
  claimBadge: {
    backgroundColor: "#eff6ff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#dbeafe",
  },
  claimBadgeText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#2563eb",
  },
});
