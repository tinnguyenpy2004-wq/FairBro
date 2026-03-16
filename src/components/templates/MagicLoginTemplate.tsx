import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
} from "react-native";
import AppButton from "@/components/atoms/Button/AppButton";
import { Input } from "../atoms/Input/Input";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useLanguageStore } from "@/services/store/language.store";
import { useColorScheme } from "nativewind";
import { GoogleIcon } from "@/components/atoms/Icons/GoogleIcon";
import * as Linking from 'expo-linking';

type Props = {
  onBack: () => void;
  email: string;
  fullName: string;
  loading: boolean;
  guestLoading?: boolean;
  setEmail: (v: string) => void;
  setFullName: (v: string) => void;
  onSubmit: () => void;
  onGuest: () => void;
  mode: "login" | "signup";
  setMode: (mode: "login" | "signup") => void;

  isReviewAccount?: boolean;
  verificationCode?: string;
  setVerificationCode?: (v: string) => void;
  onVerifyCode?: () => void;
};

export function MagicLoginTemplate(props: Props) {
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-900">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View className="absolute inset-0 bg-white/50 dark:bg-slate-900/50 pointer-events-none" />

        <ScrollView
          className="flex-1"
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "center",
            paddingHorizontal: 24,
            paddingBottom: 40,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button inside ScrollView to prevent it from being pushed out */}
          <View className="w-full self-start mb-4 -ml-2">
            <TouchableOpacity
              onPress={props.onBack}
              className="flex-row items-center py-2"
            >
              <Ionicons name="chevron-back" size={24} color="#3b82f6" />
              <Text className="text-blue-500 text-lg ml-1 font-medium">
                {t.navigation?.back || "Quay lại"}
              </Text>
            </TouchableOpacity>
          </View>

          <View className="w-full max-w-md self-center">
            {/* Header */}
            <View className="mb-10">
              <Text className="text-center text-5xl text-slate-900 dark:text-white font-bold mb-4">
                {t?.auth?.app_name || "FairBro"}
              </Text>
              <Text className="text-center text-base text-slate-600 dark:text-slate-400 font-medium leading-6">
                {t?.auth?.magic_login_desc || t.none.describtion}
              </Text>
            </View>

            {/* Mode Tabs */}
            <View className="flex-row gap-3 mb-8 bg-gray-200 dark:bg-slate-800 p-1 rounded-xl">
              <TouchableOpacity
                onPress={() => props.setMode("login")}
                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                  props.mode === "login"
                    ? "bg-white dark:bg-slate-700"
                    : "bg-transparent"
                }`}
              >
                <Text
                  className={`text-center font-semibold text-sm ${
                    props.mode === "login"
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {t.auth?.login || "Đăng nhập"}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => props.setMode("signup")}
                className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                  props.mode === "signup"
                    ? "bg-white dark:bg-slate-700"
                    : "bg-transparent"
                }`}
              >
                <Text
                  className={`text-center font-semibold text-sm ${
                    props.mode === "signup"
                      ? "text-slate-900 dark:text-white"
                      : "text-slate-600 dark:text-slate-400"
                  }`}
                >
                  {t.auth?.signup || "Đăng ký"}
                </Text>
              </TouchableOpacity>
            </View>

            {/* Inputs */}
            <View className="gap-6 mb-8">
              {props.mode === "signup" && (
                <Input
                  iconName="account-outline"
                  value={props.fullName}
                  onChangeText={props.setFullName}
                  placeholder={
                    t?.auth?.display_name_placeholder || "Nhập tên hiển thị"
                  }
                  autoCapitalize="words"
                  containerStyle="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 shadow-sm"
                />
              )}

              <Input
                iconName="email-outline"
                value={props.email}
                onChangeText={props.setEmail}
                placeholder={t?.auth?.email_placeholder || "name@example.com"}
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                containerStyle="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 shadow-sm"
              />

              {/* 🔥 Review Code Input */}
              {props.isReviewAccount && (
                <Input
                  iconName="shield-key-outline"
                  value={props.verificationCode}
                  onChangeText={props.setVerificationCode}
                  placeholder="Enter Verification Code"
                  autoCapitalize="none"
                  containerStyle="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700 shadow-sm"
                />
              )}
            </View>

            {/* Actions */}
            <View className="gap-4">
              <AppButton
                title={
                  props.isReviewAccount
                    ? "Submit Code"
                    : props.mode === "login"
                      ? t?.auth?.send_link || "Gửi Link Đăng Nhập"
                      : t?.auth?.send_signup_link || "Gửi Link Đăng Ký"
                }
                onPress={
                  props.isReviewAccount ? () => props.onVerifyCode?.() : props.onSubmit
                }
                disabled={props.loading}
                className="shadow-lg shadow-blue-500/30"
              />

              <AppButton
                title={t?.auth?.continue_guest || "Tiếp tục với tư cách khách"}
                variant="ghost"
                onPress={props.onGuest}
                disabled={props.guestLoading}
                textClassName="text-slate-600 dark:text-slate-400 text-sm font-semibold"
              />
            </View>

            {/* Terms of Service & Privacy Policy */}
            <View className="mt-8 px-4">
              <Text className="text-center text-xs text-slate-500 dark:text-slate-400 leading-5">
                {t?.auth?.tos_agree || "By creating an account or logging in, you agree to our"}{" "}
                <Text
                  className="text-blue-500 font-semibold"
                  onPress={() => Linking.openURL("https://www.notion.so/i-u-kho-n-D-ch-v-c-a-FairBro-Terms-of-Service-32593b6ce95280a4a2c3dfd5d3885d4b")}
                >
                   {t?.auth?.tos || "Terms of Service"}
                </Text>
                {" "}{t?.auth?.and || "and"}{" "}
                <Text
                  className="text-blue-500 font-semibold"
                  onPress={() => Linking.openURL("https://www.notion.so/Ch-nh-s-ch-Quy-n-ri-ng-t-c-a-FairBro-2fef84b54bfa80029813e93be1488801")}
                >
                   {t?.auth?.privacy_policy || "Privacy Policy"}
                </Text>
                . {t?.auth?.tos_zero_tolerance || "We have a zero-tolerance policy against objectionable content and abusive users."}
              </Text>
            </View>

            {/* Google Button */}
            {/*
            <View className="h-[1px] bg-gray-200 dark:bg-slate-700 my-8 w-full" />
            <TouchableOpacity className="bg-white dark:bg-slate-800 flex-row items-center w-full p-4 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm active:bg-gray-50 dark:active:bg-slate-700">
              <View className="mr-3">
                <GoogleIcon width={24} height={24} />
              </View>
              <Text className="text-slate-700 dark:text-white font-bold text-lg flex-1 text-center pr-6">
                {t?.auth?.sign_in_google || "Đăng nhập bằng Google"}
              </Text>
            </TouchableOpacity>
            */}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
