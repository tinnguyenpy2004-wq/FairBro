import { View, Modal, TextInput, TouchableOpacity, Image } from "react-native";
import { useState } from "react";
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
}) => {
  const t = useLanguageStore((s) => s.t);
  const { colorScheme } = useColorScheme();
  const isDark = colorScheme === "dark";

  const [isExpanded, setIsExpanded] = useState(false);

  const displayedGroups = isExpanded ? groups : groups.slice(0, 10);
  const showMoreVisible = !isExpanded && groups.length > 10;

  return (
    <SafeAreaView
      className="flex-1 bg-slate-50 dark:bg-slate-900"
      edges={["top", "left", "right"]}
    >
      <View className="flex-1 px-4 pt-2">
        {/* HEADER */}
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center gap-3">
            <Image source={require('assets/logo_hd.png')} style={{ width: 45, height: 45, borderRadius: 12 }} />
            <Text className="text-[22px] font-extrabold text-slate-900 dark:text-white">
              {t.groups.title}
            </Text>
          </View>

        </View>

        {/* SEARCH */}
        <View className="flex-row items-center bg-slate-100 dark:bg-slate-800 rounded-2xl px-4 h-14 mb-4">
          <TextInput
            placeholder={t.groups.search_placeholder}
            placeholderTextColor="#94A3B8"
            value={keyword}
            onChangeText={onChangeKeyword}
            className="flex-1 text-slate-900 dark:text-white text-base mr-2"
          />
          <MaterialCommunityIcons name="magnify" size={24} color="#94A3B8" />
        </View>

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
