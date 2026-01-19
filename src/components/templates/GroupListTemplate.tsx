import React from "react";
import { View, Modal, TextInput, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Group } from "@/services/api/group.api";
import { GroupList } from "@/components/organisms/GroupList/GroupList";
import { Text } from "@/components/atoms/Text/Text";
import { useLanguageStore } from "@/services/store/language.store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColorScheme } from "nativewind";

interface Props {
  groups: Group[];
  totalBalance: number;
  keyword: string;
  onChangeKeyword: (v: string) => void;

  // join group
  onPressAdd: () => void;
  showJoinModal: boolean;
  inviteCode: string;
  onChangeInviteCode: (v: string) => void;
  onCloseJoin: () => void;
  onJoinGroup: () => void;
}

export const GroupListTemplate: React.FC<Props> = ({
  groups,
  totalBalance,
  keyword,
  onChangeKeyword,
  onPressAdd,
  showJoinModal,
  inviteCode,
  onChangeInviteCode,
  onCloseJoin,
  onJoinGroup,
}) => {
  const isPositive = totalBalance >= 0;
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-900" edges={['top', 'left', 'right']}>
      <View className="flex-1 px-4 pt-2">
        {/* HEADER */}
        <View className="flex-row justify-between items-center mb-4">
            <Text className="text-3xl font-extrabold text-slate-900 dark:text-white">
                {t.groups.title}
            </Text>
            <TouchableOpacity 
                onPress={onPressAdd}
                className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-700 justify-center items-center"
            >
                <MaterialCommunityIcons name="plus" size={24} color={isDark ? "white" : "#0F172A"} />
            </TouchableOpacity>
        </View>

        {/* SEARCH */}
        <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 rounded-xl px-3 h-12 mb-4">
            <MaterialCommunityIcons name="magnify" size={20} color="#94A3B8" />
            <TextInput
                placeholder={t.groups.search_placeholder}
                placeholderTextColor="#94A3B8"
                value={keyword}
                onChangeText={onChangeKeyword}
                className="flex-1 ml-2 text-slate-900 dark:text-white text-base"
            />
        </View>

        {/* OVERVIEW CARD */}
        <View className="bg-white dark:bg-slate-800 p-5 rounded-3xl mb-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <Text className="text-slate-500 dark:text-slate-400 text-sm font-bold uppercase mb-2">
              {t.groups.financial_overview}
          </Text>
          <Text
            className={`text-3xl font-extrabold ${isPositive ? "text-emerald-500 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}`}
          >
            {isPositive ? "+" : ""}
            {(totalBalance / 1000).toFixed(0)}k VND
          </Text>
        </View>

        {/* Group list */}
        <GroupList groups={groups} />

        {/* JOIN MODAL */}
        <Modal visible={showJoinModal} transparent animationType="fade">
            <View className="flex-1 bg-black/50 justify-center items-center px-4">
                <View className="w-full bg-white dark:bg-slate-800 rounded-2xl p-6">
                    <Text className="text-xl font-bold text-slate-900 dark:text-white mb-4">
                        {t.groups.join_group}
                    </Text>

                    <TextInput
                        placeholder={t.groups.join_placeholder}
                        placeholderTextColor="#94A3B8"
                        value={inviteCode}
                        onChangeText={onChangeInviteCode}
                        className="bg-slate-100 dark:bg-slate-700 rounded-xl p-4 text-slate-900 dark:text-white mb-4"
                        autoCapitalize="characters"
                    />

                    <TouchableOpacity 
                        onPress={onJoinGroup}
                        className="bg-blue-500 rounded-xl py-3.5 items-center mb-3"
                    >
                        <Text className="text-white font-bold text-base">{t.groups.join_btn}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={onCloseJoin} className="items-center py-2">
                        <Text className="text-slate-500 dark:text-slate-400 font-semibold">{t.groups.close}</Text>
                    </TouchableOpacity>
                </View>
            </View>
        </Modal>

      </View>
    </SafeAreaView>
  );
};
