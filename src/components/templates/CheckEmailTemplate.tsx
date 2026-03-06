import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";
import { useLanguageStore } from "@/services/store/language.store";

type Props = {
  email: string;
  onBack: () => void;
  onOpenMailApp: () => void;
  onResend: () => void;
};

export default function CheckEmailTemplate({ email, onBack, onOpenMailApp, onResend }: Props) {
  const t = useLanguageStore((s) => s.t);
  
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      {/* Header: Nút Back */}
      <View className="px-4 py-2">
        <TouchableOpacity 
          onPress={onBack} 
          className="flex-row items-center"
        >
          <Ionicons name="chevron-back" size={24} color="#3b82f6" />
          <Text className="text-blue-500 text-lg ml-1">{t.navigation?.back || "Quay lại"}</Text>
        </TouchableOpacity>
      </View>

      {/* Content chính */}
      <View className="flex-1 justify-center items-center px-6 -mt-20">
        {/* Icon Envelope */}
        <MaterialCommunityIcons name="email-outline" size={100} color="#3b82f6" />
        
        {/* Title */}
        <Text className="text-2xl font-bold text-slate-900 dark:text-white mt-6 mb-2 text-center">
          {t.auth?.check_email_title || "Kiểm tra email của bạn"}
        </Text>
        
        {/* Description */}
        <Text className="text-slate-500 dark:text-slate-400 text-center mb-8 text-base leading-6">
          {t.auth?.check_email_desc ? t.auth.check_email_desc.replace("{email}", email) : `Chúng tôi đã gửi link đăng nhập đến "${email}".\nVui lòng kiểm tra hộp thư đến và nhấn vào link trong email để đăng nhập.`}
        </Text>

        {/* Button: Open Mail App */}
        <TouchableOpacity
          onPress={onOpenMailApp}
          className="w-full bg-blue-500 py-4 rounded-xl items-center shadow-sm active:bg-blue-600"
        >
          <Text className="text-white font-bold text-lg">{t.auth?.open_mail_app || "Mở ứng dụng Mail"}</Text>
        </TouchableOpacity>

        {/* Link: Resend Email */}
        <TouchableOpacity 
          onPress={onResend} 
          className="mt-6 py-2"
        >
          <Text className="text-blue-500 font-bold text-base">
            {t.auth?.resend_email || "Gửi lại email xác nhận"}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
