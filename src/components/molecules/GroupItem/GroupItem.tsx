import { View, Text, Image, TouchableOpacity } from "react-native";
import { Group } from "@/services/api/group.api";

interface Props {
  group: Group;
  onPress?: () => void;
}

export function GroupItem({ group, onPress }: Props) {
  const positive = group.your_balance >= 0;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View className="flex-row items-center bg-white rounded-2xl p-4 mb-3">
        {/* Avatar / Cover */}
        <Image
          source={{ uri: "https://picsum.photos/80" }}
          className="w-14 h-14 rounded-xl mr-4"
        />

        {/* Info */}
        <View className="flex-1">
          <Text className="text-base font-semibold text-slate-900">
            {group.name}
          </Text>
          <Text className="text-xs text-slate-500 mt-1">
            {group.member_count} thành viên
          </Text>
        </View>

        {/* Balance */}
        <Text
          className={`text-sm font-bold ${
            positive ? "text-green-500" : "text-red-500"
          }`}
        >
          {positive ? "+" : ""}
          {(group.your_balance / 1000).toFixed(0)}k
        </Text>
      </View>
    </TouchableOpacity>
  );
}
