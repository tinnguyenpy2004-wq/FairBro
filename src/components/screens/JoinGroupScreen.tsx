import React, { useEffect, useState } from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Toast from "react-native-toast-message";
import { useColorScheme } from "nativewind";

import { Text } from "@/components/atoms/Text/Text";
import { useLanguageStore } from "@/services/store/language.store";
import { joinGroupByCodeApi, getGroupsApi } from "@/services/api/group.api";
import { useAuthStore } from "@/services/store/auth.store";
import { apiClient } from "@/services/api/axios.client";

export default function JoinGroupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const currentUserId = useAuthStore((s) => s.user?.id);

  const initialCode = route.params?.code;
  const [code, setCode] = useState(initialCode || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialCode) {
      setCode(initialCode);
      joinGroup(initialCode);
    }
  }, [initialCode]);

  const extractCode = (input: string) => {
    if (input.includes("code=")) return input.split("code=")[1];
    if (input.includes("/")) return input.split("/").pop()!;
    return input.trim();
  };

  const joinGroup = async (inputCode: string) => {
    if (!inputCode.trim()) return;

    try {
      setLoading(true);
      console.log("[JOIN] Bắt đầu join với code:", inputCode);

      await joinGroupByCodeApi(extractCode(inputCode));
      console.log("[JOIN] Join API thành công");

      Toast.show({
        type: "success",
        text1: "Tham gia nhóm thành công!",
      });

      // Lấy danh sách groups
      const groups = await getGroupsApi();
      console.log("[GROUPS] Danh sách groups:", groups.map((g: any) => g.name));

      if (groups.length === 0) {
        navigation.navigate("Main", { screen: "GroupsTab" });
        return;
      }

      // Lấy group mới nhất (giả sử là group vừa join)
      const latestGroup = groups[groups.length - 1];
      const groupId = latestGroup.id;
      console.log("[GROUPS] Group giả định vừa join:", latestGroup.name, groupId);

      // Lấy members với type rõ ràng
      const membersRes = await apiClient.get(`/api/v1/groups/${groupId}/members`);
      const members: Array<{
        user_id: string;
        full_name: string;
        is_guest: boolean;
        role: string;
        can_delete: boolean;
        joined_at: string;
        avatar_url: string | null;
      }> = membersRes.data.members || [];

      console.log(
        "[MEMBERS] Danh sách members:",
        members.map((m) => `${m.full_name} - is_guest: ${m.is_guest} - user_id: ${m.user_id}`)
      );

      // Tìm bản thân với is_guest = true
      const myTempMember = members.find(
        (m) => m.user_id === currentUserId && m.is_guest === true
      );

      console.log("[DEBUG] Current User ID:", currentUserId);
      console.log("[DEBUG] My temp member found?", !!myTempMember);
      if (myTempMember) {
        console.log("[NAV] → Phát hiện temp member → Navigate đến ClaimMember");
        console.log("[NAV] Group ID truyền đi:", groupId);

        // Cách 1: Nếu ClaimMember ở root stack
       navigation.navigate("Main", {
        screen: "GroupsTab", 
        params: {
          screen: "ClaimMember",
          params: { groupId },
        },
      });
      } else {
        console.log("[NAV] → Không phải temp member → Navigate đến GroupDetail");
        navigation.navigate("Main", {
          screen: "GroupsTab", 
          params: {
            screen: "GroupDetail",
            params: { groupId },
          },
        });
      }
    } catch (err: any) {
      console.error("[ERROR] JOIN ERROR:", err?.response?.data || err?.message || err);
      let msg = "Không thể tham gia nhóm";
      if (err?.response?.status === 409) msg = "Bạn đã là thành viên";
      if (err?.response?.status === 400 || err?.response?.status === 404) msg = "Mã mời không hợp lệ";
      Toast.show({ type: "error", text1: msg });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? "#000" : "#fff" }}>
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={28}
            color={isDark ? "#fff" : "#000"}
          />
        </TouchableOpacity>
      </View>

      <View
        style={{
          flex: 1,
          alignItems: "center",
          paddingHorizontal: 24,
          paddingTop: 60,
        }}
      >
        <MaterialCommunityIcons name="link-variant" size={80} color="#3b82f6" />

        <Text style={{ fontSize: 24, fontWeight: "bold", marginVertical: 12 }}>
          {t.groups?.join_group || "Tham gia nhóm"}
        </Text>

        <Text style={{ marginBottom: 32, textAlign: "center" }}>
          {t.groups?.join_desc || "Dán link mời hoặc mã code"}
        </Text>

        <TextInput
          value={code}
          onChangeText={setCode}
          autoCapitalize="none"
          placeholder="Nhập mã code hoặc link"
          style={{
            width: "100%",
            height: 56,
            backgroundColor: "#f1f5f9",
            borderRadius: 12,
            paddingHorizontal: 16,
            marginBottom: 24,
          }}
        />

        <TouchableOpacity
          onPress={() => joinGroup(code)}
          disabled={loading}
          style={{
            width: "100%",
            height: 50,
            backgroundColor: "#3b82f6",
            borderRadius: 12,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontWeight: "bold" }}>Tham gia</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}