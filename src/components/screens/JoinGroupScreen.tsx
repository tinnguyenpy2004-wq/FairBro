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
import { joinGroupByCodeApi } from "@/services/api/group.api";

export default function JoinGroupScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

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
    if (input.includes("code=")) {
      return input.split("code=")[1];
    }
    if (input.includes("/")) {
      return input.split("/").pop()!;
    }
    return input.trim();
  };

  const joinGroup = async (inputCode: string) => {
    if (!inputCode.trim()) return;

    try {
      setLoading(true);
      const res = await joinGroupByCodeApi(extractCode(inputCode));

      // ⭐ GUEST → CLAIM
      if (res.is_guest) {
        navigation.replace("ClaimMember", {
          groupId: res.group_id,
        });
        return;
      }

      // ⭐ MEMBER → GROUP LIST
      navigation.replace("Main", {
        screen: "GroupsTab",
        params: { screen: "GroupList" },
      });
    } catch {
      Toast.show({
        type: "error",
        text1: "Không thể tham gia nhóm",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: isDark ? "#000" : "#fff" }}>
      {/* HEADER */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={28}
            color={isDark ? "#fff" : "#000"}
          />
        </TouchableOpacity>
      </View>

      {/* BODY (GIỮ NGUYÊN UI) */}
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
          {t.groups?.join_group || "Join group"}
        </Text>

        <Text style={{ marginBottom: 32, textAlign: "center" }}>
          {t.groups?.join_desc || "Paste invite link or code"}
        </Text>

        <TextInput
          value={code}
          onChangeText={setCode}
          autoCapitalize="none"
          placeholder="Enter code or link"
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
            <Text style={{ color: "#fff", fontWeight: "bold" }}>Join</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
