import Constants from "expo-constants";

export const ENV = Constants.expoConfig?.extra?.env ?? "development";
export const API_BASE_URL =
  Constants.expoConfig?.extra?.apiBaseUrl ?? "http://localhost:3000/api";
