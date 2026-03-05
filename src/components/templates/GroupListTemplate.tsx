import { View, Modal, TextInput, TouchableOpacity, Image, Platform, UIManager, Animated } from "react-native";
import { useState, useEffect, useRef } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import { Group } from "@/services/api/group.api";
import { GroupList } from "@/components/organisms/GroupList/GroupList";
import { Text } from "@/components/atoms/Text/Text";
import { useLanguageStore } from "@/services/store/language.store";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useColorScheme } from "nativewind";

interface Props {
  groups: Group[];
  keyword: string;
  onChangeKeyword: (v: string) => void;

  // join group
  onPressAdd: () => void;
  showJoinModal: boolean;
  inviteCode: string;
  onChangeInviteCode: (v: string) => void;
  onCloseJoin: () => void;
  onJoinGroup: () => void;

  // actions
  onEditGroup?: (group: Group) => void;
  onDeleteGroup?: (group: Group) => void;
  onShareGroup?: (group: Group) => void;

  //pagination
  onEndReached?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  ListFooterComponent?: React.ReactElement | null;
  showSearch?: boolean;
  // user quota
  subscriptionTier?: string | null;
  groupsRemaining?: number | null;
}

if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

export const GroupListTemplate: React.FC<Props> = ({
  groups,
  keyword,
  onChangeKeyword,
  onPressAdd,
  showJoinModal,
  inviteCode,
  onChangeInviteCode,
  onCloseJoin,
  onJoinGroup,
  onEditGroup,
  onDeleteGroup,
  onShareGroup,
  onEndReached,
  onRefresh,
  refreshing,
  ListFooterComponent,
  showSearch,
  subscriptionTier,
  groupsRemaining,
}) => {
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const [isExpanded, setIsExpanded] = useState(false);
  const animation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animation, {
      toValue: showSearch ? 1 : 0,
      duration: 300,
      useNativeDriver: false, // height does not support native driver
    }).start();
  }, [showSearch]);

  const searchHeight = animation.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 72], // 56 (h-14) + 16 (mb-4)
  });

  const searchOpacity = animation.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  });

  const displayedGroups = isExpanded ? groups : groups.slice(0, 10);
  const showMoreVisible = !isExpanded && groups.length > 10;

  return (
    <SafeAreaView
      className="flex-1 bg-slate-100 dark:bg-slate-900"
      edges={["top", "left", "right"]}
    >
      <View className="flex-1 px-4 pt-2">
        {/* HEADER REMOVED - Using Navigation Header */}

        {/* SEARCH */}
        <View style={{ overflow: 'hidden', display: showSearch ? 'flex' : 'none' }}>
          <View className="flex-row items-center bg-white dark:bg-slate-800 border border-white dark:border-slate-700 shadow-sm rounded-2xl px-4 h-14 mb-4">
            <TextInput
              placeholder={t.groups.search_placeholder}
              placeholderTextColor="#94A3B8"
              value={keyword}
              onChangeText={onChangeKeyword}
              className="flex-1 text-slate-900 dark:text-white text-base mr-2"
              // autoFocus // Remove autoFocus to avoid keyboard flicker on mount if not desired, or keep if user wants it immediate
            />
            <MaterialCommunityIcons name="magnify" size={24} color="#94A3B8" />
          </View>
        </View>
        {/* QUOTA BANNER */}
        {/*
        {subscriptionTier === "standard" && (
          <View className={`mb-4 flex-row items-center p-3 rounded-xl border ${
            (groupsRemaining ?? 0) <= 0 
              ? 'bg-rose-50 dark:bg-rose-900/30 border-rose-200 dark:border-rose-800'
              : 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800'
          }`}>
            <View className={`w-8 h-8 rounded-full items-center justify-center mr-3 ${
              (groupsRemaining ?? 0) <= 0 ? 'bg-rose-100 dark:bg-rose-800' : 'bg-blue-100 dark:bg-blue-800'
            }`}>
              <MaterialCommunityIcons 
                name={(groupsRemaining ?? 0) <= 0 ? "alert-circle-outline" : "information-outline"} 
                size={20} 
                color={
                  (groupsRemaining ?? 0) <= 0 
                    ? (isDark ? "#FDA4AF" : "#E11D48") // rose-300 / rose-600
                    : (isDark ? "#93C5FD" : "#2563EB") // blue-300 / blue-600
                } 
              />
            </View>
            <View className="flex-1">
              <Text className={`font-semibold ${
                (groupsRemaining ?? 0) <= 0 ? 'text-rose-700 dark:text-rose-300' : 'text-blue-700 dark:text-blue-300'
              }`}>
                {(groupsRemaining ?? 0) <= 0 ? t.groups.out_of_quota : t.groups.free_groups_remaining.replace("{{count}}", `${groupsRemaining}`)}
              </Text>
              <Text className={`text-xs ${
                (groupsRemaining ?? 0) <= 0 ? 'text-rose-600 dark:text-rose-400' : 'text-blue-600 dark:text-blue-400'
              }`}>
                {(groupsRemaining ?? 0) <= 0 ? t.groups.upgrade_to_pro_desc : t.groups.standard_account}
              </Text>
            </View>
          </View>
        )}
        */}

        <GroupList
          groups={displayedGroups}
          onEdit={onEditGroup}
          onDelete={onDeleteGroup}
          onShare={onShareGroup}
          onEndReached={onEndReached}
          onRefresh={onRefresh}
          refreshing={refreshing}
          ListFooterComponent={
            <>
              {showMoreVisible && (
                <TouchableOpacity
                  onPress={() => setIsExpanded(true)}
                  className="py-4 items-center"
                >
                  <View className="bg-slate-200 dark:bg-slate-700 px-4 py-2 rounded-full">
                    <Text className="text-slate-600 dark:text-slate-300 font-semibold">
                      Xem thêm
                    </Text>
                  </View>
                </TouchableOpacity>
              )}
              {ListFooterComponent}
            </>
          }
        />
      </View>
    </SafeAreaView>
  );
};
