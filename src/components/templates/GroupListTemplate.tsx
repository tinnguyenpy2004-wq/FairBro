import React from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Group } from "@/services/api/group.api";
import { GroupList } from "@/components/organisms/GroupList/GroupList";
import { Text } from "@/components/atoms/Text/Text";
import { useLanguageStore } from "@/services/store/language.store"; 

interface Props {
  groups: Group[];
  totalBalance: number;
}

export const GroupListTemplate: React.FC<Props> = ({
  groups,
  totalBalance,
}) => {
  const isPositive = totalBalance >= 0;
  const t = useLanguageStore((s) => s.t);

  return (
    <SafeAreaView className="flex-1 bg-slate-50 dark:bg-slate-900" edges={['top', 'left', 'right']}>
      <View className="flex-1 p-4">
        {/* Title */}
        <Text className="text-3xl font-extrabold mb-4 text-slate-900 dark:text-white">
          {t.groups.title}
        </Text>

        {/* Balance card */}
        <View className="bg-white dark:bg-slate-800 p-4 rounded-3xl mb-5 shadow-sm border border-slate-100 dark:border-slate-700">
          <Text className="text-slate-500 dark:text-slate-400 text-sm font-medium uppercase mb-2">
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
      </View>
    </SafeAreaView>
  );
};
