import Constants from "expo-constants";

export const ENV = Constants.expoConfig?.extra?.env ?? "development";

export const API_BASE_URL = Constants.expoConfig?.extra?.apiBaseUrl;

if (!API_BASE_URL) {
  throw new Error(
    "❌ Missing apiBaseUrl. Check app.config.ts and .env (EXPO_PUBLIC_API_BASE_URL)"
  );
}
