import React from "react";
import { View, Image, StyleSheet } from "react-native";

export const LoadingScreen = () => {
  return (
    <View style={styles.container}>
      <Image
        source={require("assets/logo_hd.png")}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#ffffff", // Màu nền giống Splash Screen
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999, // Đảm bảo luôn nằm trên cùng
  },
  logo: {
    width: 150, // Kích thước logo tùy chỉnh cho đẹp
    height: 150,
  },
});
