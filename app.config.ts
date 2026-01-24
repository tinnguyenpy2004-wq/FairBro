import "dotenv/config";

export default {
  expo: {
    name: "FairBro",
    slug: "FairBro",
    version: "1.0.0",

    orientation: "portrait",
    icon: "./assets/icon.png",

    // 👉 scheme chỉ để fallback
    scheme: "fairbro",

    userInterfaceStyle: "light",

    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
    },

    ios: {
      supportsTablet: true,

      // 🔥 BẮT BUỘC cho Universal Link
      associatedDomains: ["applinks:fairbro.com"],
    },

    android: {
      package: "com.fairbro.app",

      // 🔥 BẮT BUỘC cho App Link
      intentFilters: [
        {
          action: "VIEW",
          autoVerify: true,
          data: [
            {
              scheme: "https",
              host: "fairbro.com",
              pathPrefix: "/invite",
            },
          ],
          category: ["BROWSABLE", "DEFAULT"],
        },
      ],

      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff",
      },
    },

    web: {
      favicon: "./assets/favicon.png",
    },

    plugins: ["expo-font", "expo-web-browser"],

    extra: {
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
      env: process.env.APP_ENV || "development",

      eas: {
        projectId: "e239f582-4a7e-4a2e-8185-b09234084e08",
      },
    },
  },
};
