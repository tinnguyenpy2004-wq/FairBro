import { View } from "react-native";
import FormInput from "@/components/atoms/Input/FormInput";
import AppButton from "@/components/atoms/Button/AppButton";
import AppText from "@/components/atoms/Text/AppText";

type Props = {
  email: string;
  emailError: string;
  loading: boolean;
  success: boolean;

  setEmail: (v: string) => void;
  onSendResetLink: () => void;
  onBackToLogin: () => void;
};

export default function ForgotPasswordTemplate(props: Props) {
  if (props.success) {
    return (
      <View style={{ padding: 24, gap: 16 }}>
        <AppText align="center">
          Nếu email tồn tại, hệ thống đã gửi hướng dẫn đặt lại mật khẩu.
          {"\n"}Vui lòng kiểm tra hộp thư (và Spam).
        </AppText>

        <AppButton title="Quay lại đăng nhập" onPress={props.onBackToLogin} />
      </View>
    );
  }

  return (
    <View style={{ padding: 24, gap: 16 }}>
      <FormInput
        label="Email"
        value={props.email}
        onChangeText={props.setEmail}
        error={props.emailError}
        type="email"
      />

      <AppButton
        title="Gửi link đặt lại mật khẩu"
        onPress={props.onSendResetLink}
        loading={props.loading}
        disabled={props.loading}
      />

      <AppButton
        title="Quay lại đăng nhập"
        variant="ghost"
        onPress={props.onBackToLogin}
      />
    </View>
  );
}
