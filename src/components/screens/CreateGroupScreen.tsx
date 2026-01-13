import React, { useState } from 'react';
import { Alert, useColorScheme } from 'react-native';
import { CreateGroupTemplate } from '../../components/templates/CreateGroupTemplate';
import { Colors } from '../../constants/Colors';
import { createGroupApi } from '../../services/api/group.api';

export function CreateGroupScreen({ navigation }: any) {
  const theme = useColorScheme() || 'light';
  const color = Colors[theme];

  const [form, setForm] = useState({
    name: '',
    description: '',
    group_type: 'trip' as 'trip' | 'home' | 'couple' | 'other',
    currency: 'VND',
    budget: ''
  });
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    if (!form.name.trim()) return Alert.alert("Thông báo", "Tên nhóm không được để trống");

    setLoading(true);
    try {
      const response = await createGroupApi({
        ...form,
        budget: Number(form.budget) || 0
      });
      
      // Khi thành công, API trả về invite_code, có thể dùng để hiện Modal mời thành viên
      Alert.alert(
        "Thành công!", 
        `Mã mời của bạn là: ${response.invite_code}`,
        [{ text: "OK", onPress: () => navigation.replace('GroupDetail', { groupId: response.id }) }]
      );
    } catch (err: any) {
      Alert.alert("Lỗi", err.response?.data?.message || "Tạo nhóm thất bại");
    } finally {
      setLoading(false);
    }
  };

  return (
    <CreateGroupTemplate
      color={color}
      form={form}
      setForm={setForm}
      loading={loading}
      onSubmit={handleCreate}
      onBack={() => navigation.goBack()}
    />
  );
}