import "dotenv/config";

export default {
  expo: {
    name: "FairBro",
    slug: "FairBro",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    scheme: "namapp",
    userInterfaceStyle: "light",

    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },

    ios: {
      supportsTablet: true,
    },

    android: {
      package: "com.fairbro.app",
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
    },

    web: {
      favicon: "./assets/favicon.png",
    },

    plugins: ["expo-font", "expo-web-browser"],

    // 🔥 QUAN TRỌNG NHẤT
    extra: {
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
      env: process.env.APP_ENV || "development",
    },
    eas: {
      projectId: "e239f582-4a7e-4a2e-8185-b09234084e08",
    },
  },
};
