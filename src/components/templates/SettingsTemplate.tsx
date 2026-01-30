import React, { useState } from "react";
import { View, Text, Switch, TouchableOpacity, Image, Modal, TouchableWithoutFeedback } from "react-native";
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
  t: any; // Type this properly if possible, but 'any' is safe for quick iteration
  onEditProfile?: () => void;
  onDeleteProfile?: () => void;
};

export default function SettingsTemplate(props: Props) {
  const isDark = props.colorScheme === 'dark';
  const [modalVisible, setModalVisible] = useState(false);
  const { t } = props;

  return (
    <View className="flex-1 bg-gray-50 dark:bg-slate-900 p-4">
      {/* Profile Card */}
      <View className="flex-row items-center bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm mb-3 border border-gray-100 dark:border-slate-700">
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
          <Text className="text-lg font-bold text-slate-900 dark:text-white">{props.name || t.common.guest}</Text>
          <Text className="text-slate-500 dark:text-slate-400 text-md">{props.email || t.common.not_logged_in}</Text>
        </View>
        {props.email && (
          <TouchableOpacity onPress={props.onEditProfile} className="p-2">
            <Ionicons name="create-outline" size={24} color={isDark ? "#9CA3AF" : "#4B5563"} />
          </TouchableOpacity>
        )}
      </View>

      {/* Settings Section */}
      <View className="overflow-hidden">
        {!props.email && (
          <View>

            {/* Email Button */}
            <TouchableOpacity
              className="bg-[#3B82F6] flex-row items-center w-full p-6 rounded-3xl mb-3 border border-gray-100 dark:border-slate-700 
          active:bg-gray-50 dark:active:bg-slate-700"
              onPress={props.onSignInEmail}
            >
              <Ionicons name="mail" size={24} color={"white"} />
              <Text className="text-white font-bold text-xl ml-4 flex-1 text-center mr-6">{t.settings.sign_in_email}</Text>
            </TouchableOpacity>

            {/* Google Button */}
            <TouchableOpacity
              className="bg-white dark:bg-slate-800 flex-row items-center w-full p-6 rounded-3xl mb-3 border border-gray-100 dark:border-slate-700 
          active:bg-gray-50 dark:active:bg-slate-700"
              onPress={props.onSignInGoogle}
            >
              <View className="mr-4">
                 <GoogleIcon width={24} height={24} />
              </View>
              <Text className="text-slate-700 dark:text-white font-bold text-xl flex-1 text-center mr-10">
                  {t.settings.sign_in_google}
              </Text>
            </TouchableOpacity>

          </View>
        )}




      </View>

      <View className="bg-white dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700 overflow-hidden mb-6">


        {/* Language Selection */}
        <TouchableOpacity
          className="flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-slate-700 active:bg-gray-50 dark:active:bg-slate-700"
          onPress={() => setModalVisible(true)}
        >
          <View className="flex-row items-center">
            <Ionicons name="globe-outline" size={22} color={isDark ? "#D1D5DB" : "#1F2937"} />
            <Text className="ml-3 text-base text-slate-700 dark:text-gray-200">{t.settings.language}</Text>
          </View>
          <View className="flex-row items-center">
            <Text className="mr-2 text-slate-500 dark:text-slate-400">{props.language === 'vi' ? 'Tiếng Việt' : 'English'}</Text>
            <Ionicons name="chevron-forward" size={16} color={isDark ? "#6B7280" : "#9CA3AF"} />
          </View>
        </TouchableOpacity>

        {/* Notifications */}
        <View className="flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-slate-700">
          <View className="flex-row items-center">
            <Ionicons name="notifications-outline" size={22} color={isDark ? "#D1D5DB" : "#1F2937"} />
            <Text className="ml-3 text-base text-slate-700 dark:text-gray-200">{t.settings.notifications}</Text>
          </View>
          <Switch
            value={props.notificationsEnabled}
            onValueChange={props.onToggleNotifications}
            trackColor={{ false: '#E2E8F0', true: '#3B82F6' }}
            thumbColor={'#FFFFFF'}
          />
        </View>

        {/* Dark Mode */}
        <View className="flex-row items-center justify-between p-4 border-b border-gray-100 dark:border-slate-700">
          <View className="flex-row items-center">
            <Ionicons name="moon-outline" size={22} color={isDark ? "#D1D5DB" : "#1F2937"} />
            <Text className="ml-3 text-base text-slate-700 dark:text-gray-200">{t.settings.dark_mode}</Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={() => props.onToggleTheme()}
            trackColor={{ false: '#E2E8F0', true: '#3B82F6' }}
            thumbColor={'#FFFFFF'}
          />
        </View>

        {props.onContinueAsGuest && (
          <TouchableOpacity className="flex-row items-center p-4 active:bg-gray-50 dark:active:bg-slate-700" onPress={props.onContinueAsGuest}>
            <Ionicons name="person-circle-outline" size={22} color={isDark ? "#D1D5DB" : "#1F2937"} />
            <Text className="ml-3 text-base text-slate-700 dark:text-gray-200">{t.settings.guest_continue}</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Footer / Logout */}
      {props.email && (
        <TouchableOpacity
          className="bg-white dark:bg-slate-800 p-4 rounded-3xl border border-red-100 dark:border-red-900/30 items-center active:bg-red-50 dark:active:bg-red-900/20"
          onPress={props.onLogout}
          activeOpacity={0.7}
        >
          <Text className="text-red-500 font-bold text-base">{t.settings.logout}</Text>
        </TouchableOpacity>
      )}

      {/* Delete Account */}
      {
        props.onDeleteProfile && (
          <TouchableOpacity
            className="mt-6 items-center p-2"
            onPress={props.onDeleteProfile}
          >
            <Text className="text-slate-400 dark:text-slate-600 font-medium text-sm">{t.settings.delete_account}</Text>
          </TouchableOpacity>
        )
      }

      {/* Language Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <TouchableOpacity
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}
          activeOpacity={1}
          onPress={() => setModalVisible(false)}
        >
          <TouchableWithoutFeedback>
            <View className="bg-white dark:bg-slate-800 w-4/5 rounded-3xl p-4 shadow-lg border border-gray-100 dark:border-slate-700">
              <Text className="text-lg font-bold text-slate-900 dark:text-white mb-4 text-center">{t.settings.select_language}</Text>

              <TouchableOpacity
                className="py-3 border-b border-gray-100 dark:border-slate-700"
                onPress={() => { props.onSelectLanguage('vi'); setModalVisible(false); }}
              >
                <Text className={`text-center font-medium text-base ${props.language === 'vi' ? 'text-blue-500' : 'text-slate-700 dark:text-gray-200'}`}>Tiếng Việt</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="py-3"
                onPress={() => { props.onSelectLanguage('en'); setModalVisible(false); }}
              >
                <Text className={`text-center font-medium text-base ${props.language === 'en' ? 'text-blue-500' : 'text-slate-700 dark:text-gray-200'}`}>English</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </TouchableOpacity>
      </Modal>

    </View >
  );
}
