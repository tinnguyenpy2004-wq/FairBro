import React, { useState } from "react";
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ColorSchemeName } from "react-native";
import { Language } from "@/i18n/translations";
import { GoogleIcon } from "@/components/atoms/Icons/GoogleIcon";

type Props = {
  name?: string;
  email?: string;
  google?: string;
  onSignInEmail: () => void;
  onSignInGoogle: () => void;
  onToggleNotifications: (v: boolean) => void;
  notificationsEnabled: boolean;
  onLogout: () => void;
  onContinueAsGuest?: () => void;
  colorScheme: ColorSchemeName;
  onToggleTheme: () => void;
  language: Language;
  onSelectLanguage: (lang: Language) => void;
  t: any;
  onEditProfile?: () => void;
  onDeleteProfile?: () => void;

  /** ⭐ NEW */
  onUpgradePremium?: () => void;
  isPro?: boolean;
};

export default function SettingsTemplate(props: Props) {
  const isDark = props.colorScheme === "dark";
  const [modalVisible, setModalVisible] = useState(false);
  const { t } = props;

  return (
    <View className="flex-1 bg-slate-100 dark:bg-slate-900 p-4">
      {/* Profile Card */}
      <View className="flex-row items-center bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm mb-3 border border-slate-200 dark:border-slate-700">
        <View className="w-16 h-16 rounded-full bg-indigo-50 dark:bg-slate-700 items-center justify-center overflow-hidden">
          <Text className="text-indigo-600 dark:text-indigo-400 font-bold text-xl">
            {(props.name || "")
              .split(" ")
              .map((n) => n[0])
              .join("")
              .slice(0, 2)
              .toUpperCase() || "U"}
          </Text>
        </View>

        <View className="ml-3 flex-1">
          <View className="flex-row items-center">
            <Text className="text-lg font-bold text-slate-900 dark:text-white mr-2">
              {props.name || t.common.guest}
            </Text>
            {/* Show PRO badge next to name if user is Pro */}
            {/*
            {props.isPro && (
              <View className="bg-yellow-400 px-2 py-0.5 rounded-full">
                <Text className="text-yellow-900 text-xs font-bold">PRO</Text>
              </View>
            )}
            */}
          </View>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            className="text-slate-500 dark:text-slate-400 text-md"
          >
            {props.email || t.common.not_logged_in}
          </Text>
        </View>

        {props.email && (
          <TouchableOpacity onPress={props.onEditProfile} className="p-2">
            <Ionicons
              name="create-outline"
              size={24}
              color={isDark ? "#9CA3AF" : "#4B5563"}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Auth Buttons */}
      {!props.email && (
        <View>
          <TouchableOpacity
            className="bg-[#3B82F6] flex-row items-center w-full p-6 rounded-3xl mb-3 border border-gray-100 dark:border-slate-700"
            onPress={props.onSignInEmail}
          >
            <Ionicons name="mail" size={24} color="white" />
            <Text className="text-white font-bold text-xl ml-4 flex-1 text-center mr-6">
              {t.settings.sign_in_email}
            </Text>
          </TouchableOpacity>

          {/*
          <TouchableOpacity
            className="bg-white dark:bg-slate-800 flex-row items-center w-full p-6 rounded-3xl mb-3 border border-slate-200 shadow-sm dark:border-slate-700"
            onPress={props.onSignInGoogle}
          >
            <View className="mr-4">
              <GoogleIcon width={24} height={24} />
            </View>
            <Text className="text-slate-700 dark:text-white font-bold text-xl flex-1 text-center mr-10">
              {t.settings.sign_in_google}
            </Text>
          </TouchableOpacity>
          */}
        </View>
      )}

      {/* Settings Box */}
      <View className="bg-white dark:bg-slate-800 rounded-3xl border border-slate-200 shadow-sm dark:border-slate-700 overflow-hidden mb-6">
        {/* Language */}
        <TouchableOpacity
          className="flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-slate-700"
          onPress={() => setModalVisible(true)}
        >
          <View className="flex-row items-center">
            <Ionicons
              name="globe-outline"
              size={22}
              color={isDark ? "#D1D5DB" : "#1F2937"}
            />
            <Text className="ml-3 text-base text-slate-700 dark:text-gray-200">
              {t.settings.language}
            </Text>
          </View>

          <View className="flex-row items-center">
            <Text className="mr-2 text-slate-500 dark:text-slate-400">
              {props.language === "vi" ? "Tiếng Việt" : "English"}
            </Text>
            <Ionicons
              name="chevron-forward"
              size={16}
              color={isDark ? "#6B7280" : "#9CA3AF"}
            />
          </View>
        </TouchableOpacity>

        {/* Notifications */}
        <View className="flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-slate-700">
          <View className="flex-row items-center">
            <Ionicons
              name="notifications-outline"
              size={22}
              color={isDark ? "#D1D5DB" : "#1F2937"}
            />
            <Text className="ml-3 text-base text-slate-700 dark:text-gray-200">
              {t.settings.notifications}
            </Text>
          </View>

          <Switch
            value={props.notificationsEnabled}
            onValueChange={props.onToggleNotifications}
            trackColor={{ false: "#E2E8F0", true: "#3B82F6" }}
            thumbColor="#FFFFFF"
          />
        </View>

        {/* Dark Mode */}
        <View className="flex-row items-center justify-between p-4">
          <View className="flex-row items-center">
            <Ionicons
              name="moon-outline"
              size={22}
              color={isDark ? "#D1D5DB" : "#1F2937"}
            />
            <Text className="ml-3 text-base text-slate-700 dark:text-gray-200">
              {t.settings.dark_mode}
            </Text>
          </View>

          <Switch
            value={isDark}
            onValueChange={props.onToggleTheme}
            trackColor={{ false: "#E2E8F0", true: "#3B82F6" }}
            thumbColor="#FFFFFF"
          />
        </View>
      </View>

      {/* ⭐ Subscription Banner */}
      {/*
      {props.isPro ? (
        <View
          className="mb-4 flex-row items-center justify-between p-5 rounded-3xl
                     bg-yellow-50 dark:bg-yellow-900/30
                     border border-yellow-200 dark:border-yellow-700"
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-yellow-400/20 items-center justify-center mr-3">
              <Ionicons
                name="star"
                size={22}
                color={isDark ? "#FACC15" : "#CA8A04"}
              />
            </View>

            <View>
              <Text className="text-base font-bold text-yellow-700 dark:text-yellow-300">
                {t.settings.pro_active}
              </Text>
              <Text className="text-sm text-yellow-600 dark:text-yellow-400">
                {t.settings.pro_thanks}
              </Text>
            </View>
          </View>

          <Ionicons
            name="checkmark-circle"
            size={24}
            color={isDark ? "#FACC15" : "#CA8A04"}
          />
        </View>
      ) : props.onUpgradePremium ? (
        <TouchableOpacity
          onPress={props.onUpgradePremium}
          activeOpacity={0.85}
          className="mb-4 flex-row items-center justify-between p-5 rounded-3xl
                     bg-yellow-50 dark:bg-yellow-900/30
                     border border-yellow-200 dark:border-yellow-700"
        >
          <View className="flex-row items-center">
            <View className="w-10 h-10 rounded-full bg-yellow-400/20 items-center justify-center mr-3">
              <Ionicons
                name="star"
                size={22}
                color={isDark ? "#FACC15" : "#CA8A04"}
              />
            </View>

            <View>
              <Text className="text-base font-bold text-yellow-700 dark:text-yellow-300">
                {t.settings.upgrade_to_pro}
              </Text>
              <Text className="text-sm text-yellow-600 dark:text-yellow-400">
                {t.settings.upgrade_to_pro_features}
              </Text>
            </View>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={isDark ? "#FDE68A" : "#CA8A04"}
          />
        </TouchableOpacity>
      ) : null}
      */}

      {/* Logout */}
      {props.email && (
        <TouchableOpacity
          className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-red-100 dark:border-red-900/30 items-center"
          onPress={props.onLogout}
        >
          <Text className="text-red-500 font-bold text-base">
            {t.settings.logout}
          </Text>
        </TouchableOpacity>
      )}

      {/* Delete Account */}
      {props.onDeleteProfile && (
        <TouchableOpacity
          className="mt-6 items-center p-2"
          onPress={props.onDeleteProfile}
        >
          <Text className="text-slate-400 dark:text-slate-600 font-medium text-sm">
            {t.settings.delete_account}
          </Text>
        </TouchableOpacity>
      )}

      {/* Language Modal */}
      <Modal transparent animationType="fade" visible={modalVisible}>
        <TouchableOpacity
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "center",
            alignItems: "center",
          }}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <TouchableWithoutFeedback>
            <View className="bg-white dark:bg-slate-800 w-4/5 rounded-3xl p-4 border border-gray-100 dark:border-slate-700">
              <Text className="text-lg font-bold text-center mb-4 text-slate-900 dark:text-white">
                {t.settings.select_language}
              </Text>

              <TouchableOpacity
                className="py-3 border-b border-gray-100 dark:border-slate-700"
                onPress={() => {
                  props.onSelectLanguage("vi");
                  setModalVisible(false);
                }}
              >
                <Text className={`text-center text-base font-medium ${props.language === "vi" ? "text-blue-500" : "text-slate-700 dark:text-gray-200"}`}>
                  Tiếng Việt
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="py-3"
                onPress={() => {
                  props.onSelectLanguage("en");
                  setModalVisible(false);
                }}
              >
                <Text className={`text-center text-base font-medium ${props.language === "en" ? "text-blue-500" : "text-slate-700 dark:text-gray-200"}`}>
                  English
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}
