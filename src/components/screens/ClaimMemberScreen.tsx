import React from "react";
import { View, TouchableOpacity } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import Toast from "react-native-toast-message";

import { Text } from "@/components/atoms/Text/Text";
import { claimTempMemberApi } from "@/services/api/group.api";
import { TempMember } from "@/domain/models/User";

export default function ClaimMemberScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const { groupId, tempMembers } = route.params as {
    groupId: string;
    tempMembers: TempMember[];
  };

  const handleClaim = async (tempId: string) => {
    try {
      await claimTempMemberApi(groupId, tempId);

      Toast.show({
        type: "success",
        text1: "Xác nhận thành viên thành công",
      });

      navigation.replace("GroupDetail", { groupId });
    } catch {
      Toast.show({
        type: "error",
        text1: "Không thể xác nhận",
      });
    }
  };

  return (
    <View style={{ flex: 1, padding: 24 }}>
      <Text style={{ fontSize: 20, fontWeight: "bold", marginBottom: 16 }}>
        Bạn là ai trong nhóm?
      </Text>

      {tempMembers.map((m) => (
        <TouchableOpacity
          key={m.id}
          onPress={() => handleClaim(m.id)}
          style={{
            padding: 16,
            borderWidth: 1,
            borderRadius: 12,
            marginBottom: 12,
          }}
        >
          <Text>{m.full_name}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}
