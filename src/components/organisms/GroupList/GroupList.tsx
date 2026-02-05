import { FlatList, View, Text } from "react-native";
import { Group } from "@/services/api/group.api";
import { useNavigation } from "@react-navigation/native";
import { GroupItem } from "@/components/molecules/GroupItem/GroupItem";
import { useLanguageStore } from "@/services/store/language.store";

export function GroupList({
  groups,
  onEdit,
  onDelete,
  onShare,
  onEndReached,
  onRefresh,
  refreshing = false,
  ListFooterComponent,
}: {
  groups: Group[];
  onEdit?: (group: Group) => void;
  onDelete?: (group: Group) => void;
  onShare?: (group: Group) => void;
  onEndReached?: () => void;
  onRefresh?: () => void;
  refreshing?: boolean;
  ListFooterComponent?: React.ReactElement | null;
}) {
  const navigation = useNavigation<any>();
  const t = useLanguageStore((s) => s.t);

  return (
    <FlatList
      data={groups}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <GroupItem
          group={item}
          onPress={() =>
            navigation.navigate("GroupDetail", {
              groupId: item.id,
            })
          }
          onEdit={() => onEdit?.(item)}
          onDelete={() => onDelete?.(item)}
          onShare={() => onShare?.(item)}
        />
      )}
      showsVerticalScrollIndicator={false}

      style={{ flex: 1 }}
      contentContainerStyle={{
        flexGrow: 1,
        paddingBottom: 88, // chừa tabBar + FAB
      }}

      ListEmptyComponent={
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingTop: 40,
          }}
        >
          <Text className="text-slate-500 dark:text-slate-400 font-medium">
            {t.groups.no_groups}
          </Text>
        </View>
      }
      ListFooterComponent={ListFooterComponent}
    />
  );
}
