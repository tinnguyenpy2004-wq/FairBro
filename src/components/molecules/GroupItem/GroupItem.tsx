import { View, Text, Image, TouchableOpacity } from "react-native";
import { Group } from "@/services/api/group.api";
import { useLanguageStore } from "@/services/store/language.store";

interface Props {
  group: Group;
  onPress?: () => void;
}

export function GroupItem({ group, onPress }: Props) {
  const positive = group.your_balance >= 0;
  const t = useLanguageStore((s) => s.t);

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View className="flex-row items-center bg-white dark:bg-slate-800 rounded-2xl p-4 mb-3 border border-slate-100 dark:border-slate-700">
        {/* Avatar / Cover */}
        <Image
          source={{ uri: "https://picsum.photos/80" }}
          className="w-14 h-14 rounded-xl mr-4 bg-slate-200 dark:bg-slate-700"
        />

        {/* Info */}
        <View className="flex-1">
          <Text className="text-base font-semibold text-slate-900 dark:text-white">
            {group.name}
          </Text>
          <Text className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {group.member_count} {t.groups.members}
          </Text>
        </View>

        {/* Balance */}
        <Text
          className={`text-sm font-bold ${
            positive ? "text-green-500 dark:text-green-400" : "text-red-500 dark:text-red-400"
          }`}
        >
          {positive ? "+" : ""}
          {(group.your_balance / 1000).toFixed(0)}k
        </Text>
      </View>
    </TouchableOpacity>
  );
}
