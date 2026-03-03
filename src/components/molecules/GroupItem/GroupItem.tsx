import { View, Text, TouchableOpacity, Animated } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Group } from "@/services/api/group.api";
import { useLanguageStore } from "@/services/store/language.store";
import { Swipeable } from "react-native-gesture-handler";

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
  const t = useLanguageStore((s) => s.t);

  const typeKey = group.display_group_type || group.group_type || "";
  const catColor = getCategoryColor(typeKey);
  const catIcon = getCategoryIcon(typeKey);

  const isOwner = group.role === 'owner';

  // ... imports

  // ... helper functions

  const renderRightActions = (progress: Animated.AnimatedInterpolation<number>, dragX: Animated.AnimatedInterpolation<number>) => {
    if (!isOwner) return null;
    
    return (
      <View style={{ width: 212, flexDirection: 'row' }}>
          <TouchableOpacity
            onPress={() => {
              onEdit?.();
            }}
            className="bg-amber-500 justify-center items-end rounded-l-2xl"
            style={{ flex: 1 }}
          >
            <View style={{ width: 70, alignItems: 'center', justifyContent: 'center' }}>
               <MaterialCommunityIcons name="pencil" size={24} color="white" />
               <Text className="text-white text-[10px] font-bold mt-1">{t.common.edit}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onShare}
            className="bg-blue-500 w-[70px] justify-center items-center"
          >
             <MaterialCommunityIcons name="share-variant" size={24} color="white" />
             <Text className="text-white text-[10px] font-bold mt-1">{t.common.share}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={onDelete}
            className="bg-rose-500 w-[70px] justify-center items-center rounded-r-2xl"
          >
             <MaterialCommunityIcons name="trash-can-outline" size={24} color="white" />
             <Text className="text-white text-[10px] font-bold mt-1">{t.upload.delete}</Text>
          </TouchableOpacity>
      </View>
    );
  };

  const Content = (
    <View className="bg-white dark:bg-slate-800 rounded-2xl border border-white dark:border-slate-700 shadow-sm p-4 flex-row items-center">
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
            {isOwner && (
               <MaterialCommunityIcons name="crown" size={16} color="#EAB308" />
            )}
          </View>
          <Text className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {group.member_count} {t.groups.members?.toLowerCase()}
          </Text>
        </View>

        {/* Swipe Hint Indicator for Owner */}
        {isOwner ? (
             <MaterialCommunityIcons
                name="chevron-triple-left"
                size={24}
                color="#CBD5E1"
              />
        ) : (
            <MaterialCommunityIcons
                name="chevron-right"
                size={24}
                color="#94A3B8"
            />
        )}
    </View>
  );

  return (
    <View className="mb-3">
      <Swipeable 
        renderRightActions={renderRightActions} 
        containerStyle={{ overflow: 'visible' }}
        overshootRight={false}
      >
        <TouchableOpacity onPress={onPress} activeOpacity={0.9}>
            {Content}
        </TouchableOpacity>
      </Swipeable>
    </View>
  );
}
