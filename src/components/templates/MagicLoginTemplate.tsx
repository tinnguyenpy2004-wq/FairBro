import React, { useState } from "react";
import { View, StyleSheet, ImageBackground } from "react-native";
import AppButton from "@/components/atoms/Button/AppButton";
import AppText from "@/components/atoms/Text/AppText";
import { Input } from "../atoms/Input/Input";
import BrandHeader from "../molecules/BrandHeader";
import SocialLoginButtons from "../molecules/SocialLoginButtons";

type Props = {
  email: string;
  fullName: string;
  loading: boolean;
  setEmail: (v: string) => void;
  setFullName: (v: string) => void;
  onSubmit: () => void;
  onGuest: () => Promise<void> | void;

  onGoogle: () => void;
  onFacebook: () => void;
};

export function MagicLoginTemplate(props: Props) {

  const [guestLoading, setGuestLoading] = useState(false);

  const onGuestPress = async () => {
    if (guestLoading) return;

    setGuestLoading(true);
    try {
      await props.onGuest();
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <ImageBackground
      source={require('../../../assets/bg.jpg')}
      style={styles.container}
      resizeMode="cover"
    >
      <View style={styles.overlay} />

      <View style={styles.container}>

        <BrandHeader />
        <View style={styles.header}>
          <AppText size="xl" weight="bold" align="center">Đăng nhập không mật khẩu</AppText>
          <AppText align="center" color="secondary">Nhập email để nhận link đăng nhập</AppText>
        </View>

        <View style={styles.form}>
          <Input
            iconName="account-outline"
            value={props.fullName}
            onChangeText={props.setFullName}
            placeholder="Nhập tên hiển thị"
            autoCapitalize="words"
          />

          <Input
            iconName="email-outline"
            value={props.email}
            onChangeText={props.setEmail}
            placeholder="name@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <AppButton
            title="Gửi Link Đăng Nhập"
            onPress={props.onSubmit}
            disabled={props.loading}
          />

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
      </View>

    </ImageBackground>

  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    padding: 12,
    justifyContent: 'center',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  header: {
    marginBottom: 32,
    gap: 8,
  },
  form: {
    gap: 16,
  },
});