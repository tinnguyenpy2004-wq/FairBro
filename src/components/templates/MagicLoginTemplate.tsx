import React, { useState } from "react";
import { View, Text, TouchableOpacity, KeyboardAvoidingView, ScrollView} from "react-native";
import AppButton from "@/components/atoms/Button/AppButton";
import { Input } from "../atoms/Input/Input";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguageStore } from "@/services/store/language.store";
import { useColorScheme } from "nativewind";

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
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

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
        behavior="padding"
        className="flex-1"
      >
        <View className="absolute inset-0 bg-white/50 dark:bg-slate-900/50" />

        <View className="px-4 py-2">
          <TouchableOpacity
            onPress={props.onBack}
            className="flex-row items-center"
          >
            <Ionicons name="chevron-back" size={24} color="#3b82f6" />
            <Text className="text-blue-500 text-lg ml-1">{t.navigation.back}</Text>
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={{
            flexGrow: 1, justifyContent: 'center',
            padding: 12, paddingBottom: 150
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View>
            
            <View className="mb-8">
               <Text className="text-center text-8xl text-black dark:text-white 
              font-bold mb-2">FairBro</Text>
              <Text className="text-center text-ml text-black dark:text-white 
              font-bold mb-2">{t.none.describtion}</Text>
            </View>

            <View>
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
            </View>

            <View className="mt-8 mb-5 gap-4">
              <AppButton
                title="Gửi Link Đăng Nhập"
                onPress={props.onSubmit}
                disabled={props.loading}
              />

              <AppButton
                title="Tiếp tục với tư cách khách"
                variant="ghost"
                onPress={onGuestPress}
                disabled={guestLoading}
              />
            </View>


            <TouchableOpacity
              className="bg-white dark:bg-slate-800 flex-row items-center w-full p-6 rounded-3xl mb-3 border border-gray-100 dark:border-slate-700 
                      active:bg-gray-50 dark:active:bg-slate-700"
            >
              <Ionicons name="logo-google" size={24} color={isDark ? "#D1D5DB" : "#1F2937"} />
              <Text className="text-slate-700 dark:text-gray-200 font-bold text-xl ml-4 flex-1 text-center mr-6">{t.settings.sign_in_google}</Text>
            </TouchableOpacity>


        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </SafeAreaView >
  );
}