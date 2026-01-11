import React from 'react';
import { View, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Header } from '../molecules/Header/Header';
import { BottomNavbar } from '../organisms/BottomNavbar/BottomNavbar';
import { TabType } from '../../services/api/group.api';

interface GroupDetailTemplateProps {
  title: string;
  children: React.ReactNode;
  tab: TabType; // Sử dụng kiểu TabType cụ thể
  onTabChange: (tab: TabType) => void;
  onBack: () => void;
}

export function GroupDetailTemplate({ title, children, tab, onTabChange, onBack }: GroupDetailTemplateProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingBottom: insets.bottom }]}>
      {/* Header tránh vùng Notch phía trên */}
      <View style={{ paddingTop: insets.top, backgroundColor: '#020617' }}>
        <Header title={title} onBack={onBack} subTitle="Group Details" />
      </View>
      
      <View style={styles.content}>{children}</View>
      
      {/* BottomNavbar nhận tab và hàm change đúng kiểu dữ liệu */}
      <BottomNavbar active={tab} onChange={onTabChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  content: { flex: 1 },
});