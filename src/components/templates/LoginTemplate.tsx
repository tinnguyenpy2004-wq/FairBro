import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useState } from "react";
import BrandHeader from "@/components/molecules/BrandHeader";
import FormInput from "@/components/atoms/Input/FormInput";
import AppButton from "@/components/atoms/Button/AppButton";
import SocialLoginButtons from "@/components/molecules/SocialLoginButtons";
import AppText from "@/components/atoms/Text/AppText";

type Props = {
  email: string;
  password: string;
  error?: string;

  onEmailChange: (v: string) => void;
  onPasswordChange: (v: string) => void;

  onLogin: () => void;
  onGuest: () => Promise<void> | void;
  onGoogle: () => void;
  onFacebook: () => void;
  onForgotPassword: () => void;
};

export default function LoginTemplate(props: Props) {
  const [guestLoading, setGuestLoading] = useState(false);

  const onGuestPress = async () => {
    if (guestLoading) return;

    console.log("👆 GUEST BUTTON CLICKED");
    setGuestLoading(true);
    try {
      await props.onGuest();
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <BrandHeader />

      <FormInput
        label="Email"
        value={props.email}
        onChangeText={props.onEmailChange}
        type="email"
      />

      <FormInput
        label="Password"
        value={props.password}
        onChangeText={props.onPasswordChange}
        secureTextEntry
        type="password"
      />

      {props.error && (
        <AppText color="danger" align="center">
          {props.error}
        </AppText>
      )}

      <AppButton title="Đăng nhập" onPress={props.onLogin} />

      <TouchableOpacity onPress={props.onForgotPassword}>
        <AppText align="center" style={{ color: "#007AFF", marginTop: 12 }}>
          Quên mật khẩu?
        </AppText>
      </TouchableOpacity>

      {/* ✅ FIX GUEST BUTTON */}
      <AppButton
        title="Tiếp tục với tư cách khách"
        variant="ghost"
        onPress={onGuestPress}
        disabled={guestLoading}
      />

      <AppText align="center" color="secondary">
        Hoặc
      </AppText>

      <SocialLoginButtons
        onGoogle={props.onGoogle}
        onFacebook={props.onFacebook}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    justifyContent: "center",
    gap: 16,
  },
});
