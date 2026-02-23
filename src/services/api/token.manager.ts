import AsyncStorage from "@react-native-async-storage/async-storage";

const ACCESS_TOKEN_KEY = "ACCESS_TOKEN";

export const TokenManager = {
  async setToken(token: string | null) {
    if (token) {
      await AsyncStorage.setItem(ACCESS_TOKEN_KEY, token);
    } else {
      await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  },

  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(ACCESS_TOKEN_KEY);
  },

  async clear() {
    await AsyncStorage.removeItem(ACCESS_TOKEN_KEY);
  },
};