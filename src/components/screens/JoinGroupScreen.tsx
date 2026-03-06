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
import { Input } from "@/components/atoms/Input/Input";
import { useLanguageStore } from "@/services/store/language.store";
import { joinGroupByCodeApi, getGroupMembersApi } from "@/services/api/group.api";
import { useGroupStore } from "@/services/store/group.store";
import { Colors } from "@/constants/Colors";

export default function JoinGroupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const t = useLanguageStore((s) => s.t);
  const fetchGroups = useGroupStore((s) => s.fetchGroups);
  const groups = useGroupStore((s) => s.groups);

  const { colorScheme } = useColorScheme();
  const theme = colorScheme || "light";
  const color = Colors[theme];

  const initialCode = route.params?.code;
  const [code, setCode] = useState(initialCode || "");
  const [loading, setLoading] = useState(false);

  const hasJoinedRef = React.useRef(false);

  useEffect(() => {
    if (initialCode && !hasJoinedRef.current) {
      hasJoinedRef.current = true;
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
    const cleanCode = extractCode(inputCode);
    if (!cleanCode) return;

    try {
      setLoading(true);
      console.log("[JOIN] Starting join with code:", cleanCode);

      await joinGroupByCodeApi(cleanCode);

      Toast.show({
        type: "success",
        text1: "Tham gia nhóm thành công!",
      });

      // Refresh groups list in store
      await fetchGroups();

      // Get the joined group (the most recent one)
      // Since fetchGroups updates the store, we need to wait for it or get the list from the store
      // However, fetchGroups in group.store.ts doesn't return the groups, it just sets them.
      // So we'll get the updated groups from the store.
      const updatedGroups = useGroupStore.getState().groups;

      if (!updatedGroups || updatedGroups.length === 0) {
        navigation.navigate("Main", { screen: "GroupsTab" });
        return;
      }

      const latestGroup = updatedGroups[updatedGroups.length - 1];
      const groupId = latestGroup.id;

      // Get members using API service
      const members = await getGroupMembersApi(groupId);

      // Filter guest members (excluding owner)
      const tempMembers = members.filter(m => m.is_guest && m.role !== "owner");

      console.log("[JOIN] Found temp members:", tempMembers.length);

      if (tempMembers.length > 0) {
        navigation.navigate("Main", {
          screen: "GroupsTab",
          params: {
            screen: "ClaimMember",
            params: { groupId, tempMembers },
          },
        });
      } else {
        navigation.navigate("Main", { 
          screen: "GroupsTab",
          params: {
            screen: "GroupDetail",
            params: { groupId }
          }
        });
      }
    } catch (err: any) {
      console.error("[JOIN] Error:", err);
      let msg = "Không thể tham gia nhóm";
      if (err?.response?.status === 409) {
        setLoading(false);
        Toast.show({ 
          type: "info", 
          text1: "Thông báo", 
          text2: "Bạn đã là thành viên của nhóm này",
          visibilityTime: 4000
        });
        
        // Navigation priority: Try to find group_id if backend attached it, else fallback to GroupsTab
        try {
          await fetchGroups();
          let targetGroupId = err?.response?.data?.group_id;
          
          if (!targetGroupId && cleanCode.includes("_")) {
            targetGroupId = cleanCode.split("_")[0];
          }
          
          if (targetGroupId) {
            navigation.navigate("Main", { 
              screen: "GroupsTab",
              params: {
                screen: "GroupDetail",
                params: { groupId: targetGroupId }
              }
            });
          } else {
             navigation.navigate("Main", { screen: "GroupsTab" });
          }
        } catch {
             navigation.navigate("Main", { screen: "GroupsTab" });
        }
        return;
      }
      if (err?.response?.status === 400 || err?.response?.status === 404)
        msg = "Mã mời không hợp lệ";
      Toast.show({ type: "error", text1: msg, visibilityTime: 3000 });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: color.background }}
    >
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={28}
            color={color.text}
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
        <MaterialCommunityIcons name="link-variant" size={80} color={color.primary} />
        <Text style={{ fontSize: 24, fontWeight: "bold", marginVertical: 12, color: color.text }}>
          {t.groups?.join_group || "Tham gia nhóm"}
        </Text>
        <Text style={{ marginBottom: 32, textAlign: "center", color: color.subText }}>
          {t.groups?.join_desc || "Dán link mời hoặc mã code"}
        </Text>

        <Input
          value={code}
          onChangeText={setCode}
          autoCapitalize="none"
          placeholder="Nhập mã code hoặc link"
          containerStyle="mb-6 w-full"
        />

        <TouchableOpacity
          onPress={() => joinGroup(code)}
          disabled={loading}
          style={{
            width: "100%",
            height: 50,
            backgroundColor: color.primary,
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
