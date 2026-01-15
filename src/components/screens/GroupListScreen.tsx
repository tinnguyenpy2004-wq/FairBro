import React, { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { GroupListTemplate } from '@/components/templates/GroupListTemplate';
import { getGroups, Group } from '@/services/api/group.api';

export const GroupListScreen = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const data = await getGroups('ACCESS_TOKEN_HERE');
        setGroups(data);
      } catch (err) {
        console.log(err);
      } finally {
        setLoading(false);
      }
    };
    fetchGroups();
  }, []);

  const totalBalance = groups.reduce(
    (sum, g) => sum + g.your_balance,
    0
  );

  if (loading) return <ActivityIndicator size="large" />;

  return (
    <GroupListTemplate
      groups={groups}
      totalBalance={totalBalance}
    />
  );
};
