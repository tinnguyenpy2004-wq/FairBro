import React, { useEffect, useState } from "react";
import { View, TouchableOpacity, Share, ActivityIndicator } from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColorScheme } from "nativewind";
import QRCode from 'react-native-qrcode-svg';
import Toast from "react-native-toast-message";
import * as Clipboard from "expo-clipboard";

import { Text } from "../atoms/Text/Text";
import { createGroupInviteApi } from "@/services/api/group.api";
import { useLanguageStore } from "@/services/store/language.store";

export default function GroupShareScreen() {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const { groupId, groupName } = route.params; // Pass groupName for display
  const insets = useSafeAreaInsets();
  
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';
  const t = useLanguageStore((s) => s.t);
  
  const bgColor = isDark ? '#000000' : '#FFFFFF';
  const textColor = isDark ? '#FFFFFF' : '#000000';
  const subTextColor = isDark ? '#9CA3AF' : '#6B7280';
  const cardBgColor = isDark ? '#1F2937' : '#F3F4F6';
  const closeIconColor = isDark ? '#FFFFFF' : '#000000';
  const closeBgColor = isDark ? '#374151' : '#E5E7EB';

  const [link, setLink] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInvite();
  }, []);

  const loadInvite = async () => {
    try {
      setLoading(true);
      const res = await createGroupInviteApi(groupId);
      setLink(res.invite_link);
    } catch (err) {
      Toast.show({ type: 'error', text1: 'Lỗi', text2: 'Không thể tạo link mời' });
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (link) {
      await Clipboard.setStringAsync(link);
      Toast.show({ type: 'success', text1: 'Đã sao chép link' });
    }
  };

  const handleShare = async () => {
    if (!link) return;
    try {
      await Share.share({
        message: `Tham gia nhóm chi tiêu "${groupName || 'FairBro'}" cùng tôi bằng link này: ${link}`,
        url: link, // iOS only
      });
    } catch (error) {
      // ignore
    }
  };

  return (
    <View className="flex-1 justify-between pb-10" style={{ backgroundColor: bgColor }}>
       {/* Close Button */}
       <TouchableOpacity 
          className="absolute top-12 left-4 z-10 p-2 rounded-full"
          style={{ backgroundColor: closeBgColor }}
          onPress={() => navigation.goBack()}
       >
          <MaterialCommunityIcons name="close" size={24} color={closeIconColor} />
       </TouchableOpacity>

       <View className="flex-1 justify-center items-center px-6">
          <Text className="text-2xl font-bold mb-2" style={{ color: textColor }}>{groupName}</Text>
          <Text className="mb-8" style={{ color: subTextColor }}>{t.group_settings?.invite_members || "Mời thành viên"}</Text>

          {/* QR Card */}
          <View className="bg-white p-6 rounded-3xl items-center shadow-lg w-full aspect-square justify-center max-w-[300px]">
              {loading ? (
                  <ActivityIndicator size="large" color="#3B82F6" />
              ) : (
                  <>
                      <QRCode value={link || "loading"} size={220} />
                      <View className="absolute flex flex-row justify-center items-center w-full h-full"> 
                         <View className="bg-white p-1 rounded-full">
                            <MaterialCommunityIcons name="account-group" size={40} color="#3B82F6" />
                         </View>
                      </View>
                  </>
              )}
          </View>

          {/* Link Display */}
          <TouchableOpacity 
             onPress={handleCopy} 
             className="mt-8 flex-row items-center px-4 py-3 rounded-xl border"
             style={{ backgroundColor: cardBgColor, borderColor: closeBgColor }}
          >
             <Text className="font-bold mr-2 text-sm" numberOfLines={1} style={{ color: "#3B82F6" }}>
                {loading ? "Đang tải link..." : link}
             </Text>
             <MaterialCommunityIcons name="content-copy" size={16} color="#3B82F6" />
          </TouchableOpacity>
       </View>

       {/* Bottom Action */}
       <View className="px-6" style={{ paddingBottom: insets.bottom + 20 }}>
          <TouchableOpacity 
            onPress={handleShare}
            className="w-full bg-blue-600 py-4 rounded-full flex-row justify-center items-center"
          >
             <MaterialCommunityIcons name="share-variant" size={24} color="white" />
              <Text className="text-white font-bold text-lg ml-2">{t.common?.share || "Share"}</Text>
          </TouchableOpacity>
       </View>
    </View>
  );
}
