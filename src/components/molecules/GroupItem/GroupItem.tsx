import { View, Text, TouchableOpacity } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Group } from "@/services/api/group.api";

interface Props {
  group: Group;
  onPress?: () => void;
}

const GROUP_TYPE_STYLE: Record<
  string,
  { icon: string; bg: string }
> = {
  trip: { icon: "airplane", bg: "#3B82F6" },
  home: { icon: "home", bg: "#22C55E" },
  couple: { icon: "heart", bg: "#EC4899" },
  project: { icon: "briefcase", bg: "#F59E0B" },
  default: { icon: "account-group", bg: "#64748B" },
};

export function GroupItem({ group, onPress }: Props) {
  const positive = Number(group.your_balance) >= 0;

  const style =
    GROUP_TYPE_STYLE[group.group_type] ?? GROUP_TYPE_STYLE.default;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View className="flex-row items-center bg-white rounded-2xl p-4 mb-3">
        {/* Avatar */}
        <View
          className="w-14 h-14 rounded-xl mr-4 items-center justify-center"
          style={{ backgroundColor: style.bg }}
        >
          <MaterialCommunityIcons
            name={style.icon as any}
            size={28}
            color="#FFFFFF"
          />
        </View>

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
          {(Number(group.your_balance) / 1000).toFixed(0)}k
        </Text>
      </View>
    </TouchableOpacity>
  );
}
