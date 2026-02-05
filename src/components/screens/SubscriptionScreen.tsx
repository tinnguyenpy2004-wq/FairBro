import React from 'react';
import { useColorScheme, Alert } from 'react-native';
import { SubscriptionTemplate } from '../templates/SubscriptionTemplate';
import { Colors } from '@/constants/Colors';

export function SubscriptionScreen({ navigation }: any) {
  const theme = useColorScheme() || 'light';
  const color = Colors[theme];

  const features = [
    { label: 'Upload ảnh chi tiêu' },
    { label: 'Tạo nhóm không giới hạn' },
    { label: 'Thông báo của app' },
    { label: 'Không quảng cáo' },
  ];

  const handleSubscribe = () => {
    Alert.alert("Thông báo", "Đăng ký thành công!");
  };

  const handleShare = () => {
    navigation.goBack();
  };

  return (
    <SubscriptionTemplate
      color={color}
      features={features}
      onSubscribe={handleSubscribe}
      onShare={handleShare}
      onBack={() => navigation.goBack()}
    />
  );
}