import React, { useState } from "react";
import { View, TextInput, TouchableOpacity, ActivityIndicator } from "react-native";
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
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const route = useRoute<any>();
  const initialCode = route.params?.code; // Get code from deep link params

  const [code, setCode] = useState(initialCode || "");
  const [loading, setLoading] = useState(false);

  // Auto join if deep link with code? Or just pre-fill. 
  // User said: "when opening app with such URL, automatically join group"
  React.useEffect(() => {
    if (initialCode) {
        // We set the code state, and we can trigger join explicitly if we want.
        // But we need to use 'code' state which might not be updated yet in closure if we call handleJoin immediately.
        // Proper way: 
        setCode(initialCode);
        
        // Trigger join immediately
        joinGroup(initialCode);
    }
  }, [initialCode]);

  // Extract logic to reused function
  const joinGroup = async (inputCode: string) => {
      if (!inputCode.trim()) return;
      
      // Parse if it is a URL like namapp://join-group?code=...
      // Or just a plain code.
      // Logic:
      let cleanCode = inputCode.trim();
      
      // Handle custom scheme url
      if (cleanCode.includes("join-group?code=")) {
          const match = cleanCode.match(/code=([^&]*)/);
          if (match && match[1]) {
              cleanCode = match[1];
          }
      } 
      // Handle standard http/https links if backend sends them (e.g. fairbro.com/join/CODE)
      else if (cleanCode.includes("/")) {
          cleanCode = cleanCode.split("/").pop()!;
      }

      try {
        setLoading(true);
        await joinGroupByCodeApi(cleanCode);
        
        Toast.show({
          type: "success",
          text1: "Thành công",
          text2: "Bạn đã tham gia nhóm",
        });
  
        // Use replace to remove Join screen from stack and go to Main (Tab)
        // Passing screen: "GroupsTab" ensures we land on the list
        navigation.replace("Main", { screen: "GroupsTab", params: { screen: "GroupList" } });
         
      } catch (err: any) {
        const apiError = err?.response?.data;
        let message = "Không thể tham gia nhóm";
        if (apiError?.error === 'INVALID_CODE') message = "Mã mời không hợp lệ";
        if (apiError?.error === 'ALREADY_JOINED') message = "Bạn đã ở trong nhóm này";
        
        Toast.show({
          type: "error",
          text1: "Lỗi",
          text2: message || apiError?.message,
        });
      } finally {
        setLoading(false); 
      }
  };

  const handleJoin = () => joinGroup(code);

  const bgColor = isDark ? "#000000" : "#ffffff"; 
  const textColor = isDark ? "#ffffff" : "#0f172a";
  const subTextColor = isDark ? "#9ca3af" : "#64748b";
  const inputBg = isDark ? "#1f2937" : "#f1f5f9";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: bgColor }}>
      {/* HEADER */}
      <View style={{ paddingHorizontal: 16, paddingTop: 10 }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <MaterialCommunityIcons name="arrow-left" size={28} color={textColor} />
        </TouchableOpacity>
      </View>

      <View style={{ flex: 1, alignItems: "center", paddingHorizontal: 24, paddingTop: 60 }}>
        {/* ICON */}
        <MaterialCommunityIcons name="link-variant" size={80} color="#3b82f6" style={{ marginBottom: 24 }} />

        {/* TITLE */}
        <Text style={{ fontSize: 24, fontWeight: "bold", color: textColor, marginBottom: 12 }}>
          {t.groups?.join_group || "Join a group"}
        </Text>

        {/* DESCRIPTION */}
        <Text style={{ fontSize: 16, color: subTextColor, textAlign: "center", marginBottom: 32 }}>
          {t.groups?.join_desc || "Ask your friends to share the group link/code with you. Then, just paste it here."}
        </Text>

        {/* INPUT */}
        <TextInput
          placeholder={t.groups?.join_placeholder || "Enter code or link"}
          placeholderTextColor="#64748b"
          value={code}
          onChangeText={setCode}
          autoCapitalize="none"
          style={{
            width: "100%",
            height: 56,
            backgroundColor: inputBg,
            borderRadius: 12,
            paddingHorizontal: 16,
            fontSize: 16,
            color: textColor,
            marginBottom: 24,
          }}
        />

        {/* BUTTON */}
        <TouchableOpacity
          onPress={handleJoin}
          disabled={loading || !code.trim()}
          style={{
            width: "100%",
            height: 50,
            backgroundColor: "#3b82f6",
            borderRadius: 12,
            justifyContent: "center",
            alignItems: "center",
            opacity: code.trim() ? 1 : 0.6
          }}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={{ color: "white", fontSize: 16, fontWeight: "bold" }}>
              {t.groups?.join_btn || "Join"}
            </Text>
          )}
        </TouchableOpacity>

      </View>
    </SafeAreaView>
  );
}
