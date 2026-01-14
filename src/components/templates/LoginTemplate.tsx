import { View, StyleSheet } from "react-native";
import BrandHeader from "@/components/molecules/BrandHeader";
import FormInput from "@/components/molecules/FormInput";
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
  onGuest: () => void;
  onGoogle: () => void;
  onFacebook: () => void;
};

export default function LoginTemplate(props: Props) {
  return (
    <View style={styles.container}>
      <BrandHeader />

      {/* EMAIL */}
      <FormInput
        label="Email"
        value={props.email}
        onChangeText={props.onEmailChange}
        type="email" // ✅ QUAN TRỌNG
      />

      {/* PASSWORD */}
      <FormInput
        label="Password"
        value={props.password}
        onChangeText={props.onPasswordChange}
        secureTextEntry
        type="password" // ✅ QUAN TRỌNG
      />

      {/* ERROR */}
      {props.error && (
        <AppText color="danger" align="center">
          {props.error}
        </AppText>
      )}

      {/* LOGIN */}
      <AppButton title="Đăng nhập" onPress={props.onLogin} />

      {/* GUEST */}
      <AppButton
        title="Tiếp tục với tư cách khách"
        variant="ghost"
        onPress={props.onGuest}
      />

      <AppText align="center" color="secondary">
        Hoặc
      </AppText>

      {/* SOCIAL */}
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
