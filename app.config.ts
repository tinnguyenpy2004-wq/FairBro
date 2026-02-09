import "dotenv/config";

export default {
  expo: {
    name: "FairBro",
    slug: "FairBro",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    scheme: "namapp",
    userInterfaceStyle: "automatic",
    jsEngine: "hermes",

    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
      dark: {
        image: "./assets/splash-icon-dark.jpg",
        backgroundColor: "#1f2937", // Matching slate-800 or just black. Uploaded image has generic dark bg. Let's use black or #121212. User said "background cùng màu đen". So #000000.
      },
    },

    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.amazing.fairbro"
    },

    android: {
      package: "com.amazing.fairbro",
      usesCleartextTraffic: true,
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
      edgeToEdgeEnabled: true,
      predictiveBackGestureEnabled: false,
      googleServicesFile: "./google-services.json",
    },

    web: {
      favicon: "./assets/favicon.png",
    },

    plugins: ["expo-font", "expo-web-browser", "expo-notifications"],

    extra: {
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
      env: process.env.APP_ENV || "development",
      eas: {
        projectId: "f7df2c44-a671-4f86-b998-d786cfdc518d",
      },
    },
  },
};
