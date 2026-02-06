import React from 'react';
import Toast from 'react-native-toast-message';
import { CreateGroupTemplate } from '@/components/templates/CreateGroupTemplate';
import { useNavigation } from '@react-navigation/native';
import { useCreateGroupViewModel } from '@/viewmodels/useCreateGroup';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from "nativewind";
export default function CreateGroupScreen() {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme || 'light';
  const color = Colors[theme];
  const navigation = useNavigation();

  const vm = useCreateGroupViewModel();

  const onSubmit = async () => {
    try {
      await vm.submit();
      Toast.show({
        type: 'success',
        text1: 'Thành công',
        text2: 'Tạo nhóm thành công 🎉'
      });
      navigation.goBack();
    } catch (e: any) {
      Toast.show({
        type: 'error',
        text1: 'Lỗi',
        text2: 'Không thể tạo nhóm'
      });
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
      categories={vm.categories}
      loadingCategories={vm.loadingCategories}
    />
  );
}

