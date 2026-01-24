import React from 'react';
import { Alert, useColorScheme } from 'react-native';
import { CreateGroupTemplate } from '@/components/templates/CreateGroupTemplate';
import { useNavigation } from '@react-navigation/native';
import { useCreateGroupViewModel } from '@/viewmodels/useCreateGroup';
import { Colors } from '@/constants/Colors';

export default function CreateGroupScreen() {
  const theme = useColorScheme() || 'light';
  const color = Colors[theme];
  const navigation = useNavigation();

  const vm = useCreateGroupViewModel();

  const onSubmit = async () => {
    try {
      await vm.submit();
      Alert.alert('Thành công', 'Tạo nhóm thành công 🎉');
      navigation.goBack();
    } catch {
      Alert.alert('Lỗi', 'Không thể tạo nhóm');
    }
  };

  return (
    <CreateGroupTemplate
      color={color}
      form={vm.form}
      setForm={vm.setForm}
      members={vm.members}
      setMembers={vm.setMembers}
      loading={vm.loading}
      onSubmit={onSubmit}
      onAddMember={vm.addMember}
      onBack={() => navigation.goBack()}
    />
  );
}

