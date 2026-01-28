import React, { useState } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, Platform, ScrollView } from "react-native";
import AppButton from "@/components/atoms/Button/AppButton";
import AppText from "@/components/atoms/Text/AppText";
import { Input } from "../atoms/Input/Input";
import BrandHeader from "../molecules/BrandHeader";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";

type Props = {
  onBack: () => void;
  email: string;
  fullName: string;
  loading: boolean;
  setEmail: (v: string) => void;
  setFullName: (v: string) => void;
  onSubmit: () => void;
  onGuest: () => Promise<void> | void;

};

export function MagicLoginTemplate(props: Props) {

  const [guestLoading, setGuestLoading] = useState(false);

  const onGuestPress = async () => {
    if (guestLoading) return;

    setGuestLoading(true);
    try {
      await props.onGuest();
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-slate-900">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="absolute inset-0 bg-white/50 dark:bg-slate-900/50" />

        <View className="px-4 py-2">
          <TouchableOpacity
            onPress={props.onBack}
            className="flex-row items-center"
          >
            <Ionicons name="chevron-back" size={24} color="#3b82f6" />
            <Text className="text-blue-500 text-lg ml-1">Quay lại</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 12 }}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            <BrandHeader />
            <View className="mb-8 gap-2">
              <AppText size="xl" weight="bold" align="center">Đăng nhập không mật khẩu</AppText>
              <AppText align="center" color="secondary">Nhập email để nhận link đăng nhập</AppText>
            </View>

            <View className="gap-4">
              <Input
                iconName="account-outline"
                value={props.fullName}
                onChangeText={props.setFullName}
                placeholder="Nhập tên hiển thị"
                autoCapitalize="words"
              />

              <Input
                iconName="email-outline"
                value={props.email}
                onChangeText={props.setEmail}
                placeholder="name@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <AppButton
                title="Gửi Link Đăng Nhập"
                onPress={props.onSubmit}
                disabled={props.loading}
              />

              <AppText align="center" color="secondary">
                Hoặc
              </AppText>

              <AppButton
                title="Tiếp tục với tư cách khách"
                variant="ghost"
                onPress={onGuestPress}
                disabled={guestLoading}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}