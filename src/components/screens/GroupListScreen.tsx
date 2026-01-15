import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { getGroups, Group } from "@/services/api/group.api";
import { GroupList } from "../organisms/GroupList/GroupList";


export function GroupListScreen() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getGroups("ACCESS_TOKEN").then((res) => {
      setGroups(res);
      setLoading(false);
    });
  }, []);

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-slate-100 px-4 pt-4">
      <GroupList groups={groups} />
    </View>
  );
}
