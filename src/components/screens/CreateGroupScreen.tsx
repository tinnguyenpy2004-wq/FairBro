import React from 'react';
import Toast from 'react-native-toast-message';
import { CreateGroupTemplate } from '@/components/templates/CreateGroupTemplate';
import { useNavigation } from '@react-navigation/native';
import { useCreateGroupViewModel } from '@/viewmodels/useCreateGroup';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from "nativewind";
import { useAuthStore } from '@/services/store/auth.store';
import { useLanguageStore } from '@/services/store/language.store';
import { hasProfanity } from '@/utils/profanityFilter';

export default function CreateGroupScreen() {
  const { colorScheme } = useColorScheme();
  const theme = colorScheme || 'light';
  const color = Colors[theme];
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);
  const t = useLanguageStore((state) => state.t);

  const vm = useCreateGroupViewModel();

  const onSubmit = async () => {
    if (hasProfanity(vm.form.name)) {
      Toast.show({
        type: 'error',
        text1: t.common?.error || "Lỗi",
        text2: t.common?.profanity_group_name || "Tên nhóm chứa từ ngữ không phù hợp. Vui lòng sửa lại.",
      });
      return;
    }

    try {
      await vm.submit();
      Toast.show({
        type: 'success',
        text1: t.common.success,
        text2: t.create_group.create_success
      });
      navigation.goBack();
    } catch (err: any) {
      if (err.message === 'GROUP_NAME_REQUIRED') {
        Toast.show({
          type: 'error',
          text1: t.common.error,
          text2: t.create_group.error_name_required,
        });
        return;
      }
      if (err.message === 'CATEGORY_REQUIRED') {
        Toast.show({
          type: 'error',
          text1: t.common.error,
          text2: t.create_group.error_category_required,
        });
        return;
      }
      
      const beError = err?.response?.data?.message || err?.response?.data?.detail;
      Toast.show({
        type: 'error',
        text1: t.create_group.error_create_failed,
        text2: typeof beError === 'string' ? beError : t.common.error_occurred,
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

