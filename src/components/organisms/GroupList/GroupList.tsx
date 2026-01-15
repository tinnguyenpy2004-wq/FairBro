import { FlatList } from "react-native";
import { Group } from "@/services/api/group.api";

import { useNavigation } from "@react-navigation/native";
import { GroupItem } from "@/components/molecules/GroupItem/GroupItem";

interface Props {
  groups: Group[];
}

export function GroupList({ groups }: Props) {
  const navigation = useNavigation<any>();

  return (
    <FlatList
      data={groups}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <GroupItem
          group={item}
          onPress={() =>
            navigation.navigate("GroupDetail", { groupId: item.id })
          }
        />
      )}
      showsVerticalScrollIndicator={false}
    />
  );
}
