import { FlatList, View, Text } from "react-native";
import { Group } from "@/services/api/group.api";
import { useNavigation } from "@react-navigation/native";
import { GroupItem } from "@/components/molecules/GroupItem/GroupItem";

export function GroupList({ groups }: { groups: Group[] }) {
  const navigation = useNavigation<any>();

  return (
    <FlatList
      data={groups}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <GroupItem
          group={item}
          onPress={() =>
            navigation.navigate("AddExpense", {
  groupId: item.id,})
          }
        />
      )}
      showsVerticalScrollIndicator={false}

      /* 🔥 FIX CHÍ MẠNG */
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
          }}
        >
          <Text>Chưa có nhóm nào</Text>
        </View>
      }
    />
  );
}
