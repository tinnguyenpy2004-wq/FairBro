import React from 'react';
import { View, StyleSheet, Image } from 'react-native';
import { Text } from '@/components/atoms/Text/Text';
import { Group } from '@/services/api/group.api';


interface Props {
  group: Group;
}

export const GroupItem: React.FC<Props> = ({ group }) => {
  const isPositive = group.your_balance >= 0;

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: 'https://picsum.photos/80' }}
        style={styles.avatar}
      />

      <View style={{ flex: 1 }}>
        <Text style={styles.name}>{group.name}</Text>

        <Text style={styles.members}>
          {group.member_count} thành viên
        </Text>
      </View>

      <Text
        style={[
          styles.balance,
          { color: isPositive ? '#22C55E' : '#EF4444' },
        ]}
      >
        {isPositive ? '+' : ''}
        {(group.your_balance / 1000).toFixed(0)}k
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 14,
    backgroundColor: '#fff',
    borderRadius: 14,
    marginBottom: 12,
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 12,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
  },
  members: {
    fontSize: 12,
    color: '#64748B',
    marginTop: 4,
  },
  balance: {
    fontSize: 14,
    fontWeight: '700',
  },
});
