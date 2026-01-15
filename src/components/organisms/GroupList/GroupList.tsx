import React from 'react';
import { FlatList } from 'react-native';

import { GroupItem } from '@/components/molecules/GroupItem/GroupItem';
import { Group } from '@/services/api/group.api';

interface Props {
  groups: Group[];
}

export const GroupList: React.FC<Props> = ({ groups }) => {
  return (
    <FlatList
      data={groups}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => <GroupItem group={item} />}
      showsVerticalScrollIndicator={false}
    />
  );
};
