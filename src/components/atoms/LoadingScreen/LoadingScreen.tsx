import React from "react";
import { View, Image, StyleSheet, useColorScheme } from "react-native";

export const LoadingScreen = () => {
  const isDark = useColorScheme() === "dark";

  return (
    <View style={[styles.container, { backgroundColor: isDark ? "#1D2A3D" : "#ffffff" }]}>
      <Image
        source={isDark ? require("../../../../assets/splash_icon_dark.png") : require("../../../../assets/logo_hd.png")}
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999, // Đảm bảo luôn nằm trên cùng
  },
  logo: {
    width: 150, // Kích thước logo tùy chỉnh cho đẹp
    height: 150,
  },
});
