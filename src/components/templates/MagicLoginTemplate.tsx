import React from "react";
import { View, StyleSheet } from "react-native";
import FormInput from "@/components/molecules/FormInput";
import AppButton from "@/components/atoms/Button/AppButton";
import AppText from "@/components/atoms/Text/AppText";

type Props = {
  email: string;
  fullName: string;
  loading: boolean;
  setEmail: (v: string) => void;
  setFullName: (v: string) => void;
  onSubmit: () => void;
};

export function MagicLoginTemplate(props: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <AppText size="xl" weight="bold" align="center">Đăng nhập không mật khẩu</AppText>
        <AppText align="center" color="gray">Nhập email để nhận link đăng nhập thần kỳ</AppText>
      </View>

      <View style={styles.form}>
        <FormInput
          label="Họ và tên"
          value={props.fullName}
          onChangeText={props.setFullName}
          placeholder="Nhập tên hiển thị"
        />
        
        <FormInput
          label="Email"
          value={props.email}
          onChangeText={props.setEmail}
          type="email"
          placeholder="name@example.com"
        />

        <AppButton
          title="Gửi Link Đăng Nhập"
          onPress={props.onSubmit}
          loading={props.loading}
          disabled={props.loading}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: 'center',
    backgroundColor: '#fff', // Nên dùng theme color
  },
  header: {
    marginBottom: 32,
    gap: 8,
  },
  form: {
    gap: 16,
  }
});