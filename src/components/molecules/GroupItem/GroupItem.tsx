import { View, Text, TouchableOpacity } from "react-native";
import { useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Group } from "@/services/api/group.api";
import { useLanguageStore } from "@/services/store/language.store";

interface Props {
  group: Group;
  onPress?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  onShare?: () => void;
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

export function GroupItem({ group, onPress, onEdit, onDelete, onShare }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const positive = Number(group.your_balance) >= 0;
  const t = useLanguageStore((s) => s.t);

  const style =
    GROUP_TYPE_STYLE[group.group_type] ?? GROUP_TYPE_STYLE.default;

  const isOwner = group.role === 'owner';

  return (
    <View className="mb-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View className="flex-row items-center p-4">
          {/* Avatar / Icon */}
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
            <Text className="text-base font-semibold text-slate-900 dark:text-white">
              {group.name}
            </Text>
            <Text className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              {group.member_count} {t.groups.members?.toLowerCase()}
            </Text>
          </View>

          {/* Owner Actions Toggle */}
          {isOwner && (
            <TouchableOpacity 
              className="p-2 mr-1" 
              onPress={() => setIsExpanded(!isExpanded)}
            >
              <MaterialCommunityIcons
                name="dots-horizontal"
                size={24}
                color="#64748B"
              />
            </TouchableOpacity>
          )}

          {/* Chevron */}
          <MaterialCommunityIcons
            name="chevron-right"
            size={24}
            color="#94A3B8"
          />
        </View>
      </TouchableOpacity>

      {/* Expandable Menu */}
      {isOwner && isExpanded && (
        <View className="flex-row border-t border-slate-100 dark:border-slate-700">
          <TouchableOpacity 
            onPress={onEdit}
            className="flex-1 p-3 items-center justify-center flex-row border-r border-slate-100 dark:border-slate-700"
          >
            <MaterialCommunityIcons name="pencil" size={18} color="#64748B" />
            <Text className="ml-2 text-slate-600 dark:text-slate-300 font-medium">Sửa</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            onPress={onShare}
            className="flex-1 p-3 items-center justify-center flex-row border-r border-slate-100 dark:border-slate-700"
          >
            <MaterialCommunityIcons name="share-variant" size={18} color="#3B82F6" />
            <Text className="ml-2 text-blue-500 font-medium">Chia sẻ</Text>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={onDelete}
            className="flex-1 p-3 items-center justify-center flex-row"
          >
            <MaterialCommunityIcons name="trash-can-outline" size={18} color="#EF4444" />
            <Text className="ml-2 text-red-500 font-medium">Xóa</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}
