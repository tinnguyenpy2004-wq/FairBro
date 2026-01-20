import { useState } from "react";
import { useColorScheme } from "react-native";
import Toast from "react-native-toast-message";
import { useNavigation } from "@react-navigation/native";

import { CreateGroupTemplate } from "@/components/templates/CreateGroupTemplate";
import { createGroupApi } from "@/services/api/group.api";
import { Colors } from "@/constants/Colors";
import { CreateGroupPayload } from "@/domain/models/Group";

export function CreateGroupScreen() {
  const navigation = useNavigation<any>();
  const theme = useColorScheme() || "light";
  const color = Colors[theme];

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<CreateGroupPayload>({
    name: "",
    description: "",
    group_type: "trip",
    currency: "VND",
    budget: 0,
  });

  const onSubmit = async () => {
    if (!form.name.trim()) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: "Vui lòng nhập tên nhóm",
      });
      return;
    }

    try {
      setLoading(true);

      await createGroupApi({
        ...form,
        budget: Number(form.budget),
      });

      Toast.show({
        type: "success",
        text1: "Thành công",
        text2: "Tạo nhóm thành công",
      });

      // 🔥 quay về + reload
      navigation.goBack();
    } catch (err: any) {
      Toast.show({
        type: "error",
        text1: "Lỗi",
        text2: err?.response?.data?.message || "Không thể tạo nhóm",
      });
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
      onSubmit={onSubmit}
      onBack={() => navigation.goBack()}
    />
  );
}
