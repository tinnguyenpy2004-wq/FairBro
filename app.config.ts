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
      jsEngine: "hermes",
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
        googleServicesFile: "./google-services.json",
      },

      web: {
        favicon: "./assets/favicon.png",
      },

      plugins: ["expo-font", "expo-web-browser","expo-notifications"],

      // 🔥 QUAN TRỌNG NHẤT
      extra: {
        apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
        env: process.env.APP_ENV || "development",
        eas: {
          projectId: "26bf92e1-1bfc-40a0-8d14-fa33f13cae28",
          
        },
      },
      
    },
  };
