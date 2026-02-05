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

const getCategoryColor = (name: string) => {
  const n = (name || "").toLowerCase();
  if (n.includes('chuyến đi') || n.includes('trip')) return '#3B82F6'; // Blue
  if (n.includes('nhà chung') || n.includes('home')) return '#F97316'; // Orange
  if (n.includes('cặp đôi') || n.includes('couple')) return '#EC4899'; // Pink
  if (n.includes('sự kiện') || n.includes('event')) return '#8B5CF6'; // Purple
  if (n.includes('dự án') || n.includes('project')) return '#10B981'; // Green
  return '#64748B'; // Gray default
};

const getCategoryIcon = (name: string): string => {
  const n = (name || "").toLowerCase();
  if (n.includes('chuyến đi') || n.includes('trip')) return 'airplane';
  if (n.includes('nhà chung') || n.includes('home')) return 'home';
  if (n.includes('cặp đôi') || n.includes('couple')) return 'heart';
  if (n.includes('sự kiện') || n.includes('event')) return 'calendar-star';
  if (n.includes('dự án') || n.includes('project')) return 'briefcase';
  return 'dots-horizontal';
};

export function GroupItem({ group, onPress, onEdit, onDelete, onShare }: Props) {
  const [isExpanded, setIsExpanded] = useState(false);
  const positive = Number(group.your_balance) >= 0;
  const t = useLanguageStore((s) => s.t);

  const typeKey = group.display_group_type || group.group_type || "";
  const catColor = getCategoryColor(typeKey);
  const catIcon = getCategoryIcon(typeKey);

  const isOwner = group.role === 'owner';

  return (
    <View className="mb-3 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 overflow-hidden">
      <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
        <View className="flex-row items-center p-4">
          {/* Avatar / Icon */}
          <View
            className="w-14 h-14 rounded-xl mr-4 items-center justify-center border"
            style={{
              backgroundColor: `${catColor}15`,
              borderColor: `${catColor}30`
            }}
          >
            <MaterialCommunityIcons
              name={catIcon as any}
              size={28}
              color={catColor}
            />
          </View>

          {/* Info */}
          <View className="flex-1">
            <View className="flex-row items-center gap-2">
              <Text className="text-base font-semibold text-slate-900 dark:text-white">
                {group.name}
              </Text>
              {typeKey && (
                <View
                  className="px-2 py-0.5 rounded-md border"
                  style={{ borderColor: `${catColor}40`, backgroundColor: `${catColor}10` }}
                >
                  <Text style={{ color: catColor, fontSize: 10, fontWeight: '700' }}>
                    {typeKey.toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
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
