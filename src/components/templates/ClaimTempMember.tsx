import React from "react";
import { Modal, View, TouchableOpacity, FlatList } from "react-native";
import { Text } from "@/components/atoms/Text/Text";
import { TempMember } from "@/domain/models/User";

interface Props {
  visible: boolean;
  members: TempMember[];
  onSelect: (id: string) => void;
  onClose: () => void;
}

export const ClaimTempMemberModal = ({
  visible,
  members,
  onSelect,
  onClose,
}: Props) => {
  if (!visible) return null;

  return (
    <Modal visible transparent animationType="fade">
      <View style={{
        flex: 1,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "center",
        padding: 24,
      }}>
        <View style={{
          backgroundColor: "#fff",
          borderRadius: 16,
          padding: 16,
        }}>
          <Text style={{ fontSize: 18, fontWeight: "bold", marginBottom: 12 }}>
            Bạn là ai trong nhóm?
          </Text>

          <FlatList
            data={members}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                onPress={() => onSelect(item.id)}
                style={{
                  paddingVertical: 12,
                  borderBottomWidth: 1,
                  borderColor: "#e5e7eb",
                }}
              >
                <Text>{item.full_name}</Text>
              </TouchableOpacity>
            )}
          />

          <TouchableOpacity
            onPress={onClose}
            style={{ marginTop: 12, alignSelf: "flex-end" }}
          >
            <Text style={{ color: "#ef4444" }}>Bỏ qua</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
