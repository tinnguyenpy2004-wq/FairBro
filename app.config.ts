import "dotenv/config";

export default {
  expo: {
    name: "FairBro",
    slug: "FairBro",
    version: "1.1.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    scheme: "namapp",
    userInterfaceStyle: "light",
    jsEngine: "hermes",

    splash: {
      image: "./assets/splash_icon.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff",
      dark: {
        image: "./assets/splash_icon_dark.png",
        backgroundColor: "#1D2A3D",
      },
    },

    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.amazing.fairbro",
      infoPlist: {
        LSApplicationQueriesSchemes: ["googlegmail", "message", "mailto"],
      },
    },

    android: {
      package: "com.amazing.fairbro",
      usesCleartextTraffic: true,
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive_icon.png",
        backgroundColor: "#ffffff",
      },
      edgeToEdgeEnabled: false,
      predictiveBackGestureEnabled: false,
      googleServicesFile: "./google-services.json",
    },

    web: {
      favicon: "./assets/favicon.png",
    },

    plugins: [
      "expo-font",
      "expo-web-browser",
      [
        "expo-notifications",
        {
          icon: "./assets/icon.png",
          color: "#ffffff",
        },
      ],
      "./plugins/withGradleProperties.js",
    ],

    extra: {
      apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
      env: process.env.APP_ENV || "development",
      eas: {
        projectId: "e239f582-4a7e-4a2e-8185-b09234084e08",
      },
    },
  },
};
