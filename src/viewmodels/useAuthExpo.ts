import * as WebBrowser from "expo-web-browser";
import * as Google from "expo-auth-session/providers/google";
import { useEffect } from "react";
import { authApi } from "@/services/api/auth.api";
import { useAuthStore } from "@/services/store/auth.store";

WebBrowser.maybeCompleteAuthSession();

export function useAuthExpo() {
  const setAuth = useAuthStore((s) => s.setAuth);
  const logout = useAuthStore((s) => s.logout);

  // Read client IDs from app config (expo.extra) or env. Use dynamic require to avoid missing type declarations.
  let extra: any = {};
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const C = require("expo-constants");
    extra =
      (C.expoConfig && C.expoConfig.extra) ||
      (C.manifest && C.manifest.extra) ||
      {};
  } catch (e) {
    extra = {};
  }

  const webClientId =
    extra.GOOGLE_WEB_CLIENT_ID || process.env.GOOGLE_WEB_CLIENT_ID || "";
  const androidClientId =
    extra.GOOGLE_ANDROID_CLIENT_ID ||
    process.env.GOOGLE_ANDROID_CLIENT_ID ||
    "";
  const iosClientId =
    extra.GOOGLE_IOS_CLIENT_ID || process.env.GOOGLE_IOS_CLIENT_ID || "";

  const [request, response, promptAsync] = Google.useAuthRequest({
    clientId: webClientId,
    androidClientId: androidClientId,
    iosClientId: iosClientId,
    scopes: ["profile", "email"],
  });

  useEffect(() => {
    async function handle() {
      if (response?.type === "success") {
        const idToken = response.authentication?.idToken;
        if (idToken) {
          try {
            // const res = await authApi.googleLogin({ id_token: idToken });
            // setAuth(res.access_token, res.user);
            console.warn("Google Login API not implemented");
          } catch (err: any) {
            console.warn("Google login failed:", err);
          }
        }
      }
    }
    handle();
  }, [response]);

  const loginWithEmail = async (email: string, password: string) => {
    // const res = await authApi.login({ email, password });
    // setAuth(res.access_token, res.user);
    // return res;
    console.warn("Email Login API not implemented");
    throw new Error("Login not implemented");
  };

  const loginWithGoogle = async () => {
    if (!request) throw new Error("Google auth request not ready");
    const result = await promptAsync();
    if (result.type !== "success") {
      throw new Error("Google auth cancelled or failed");
    }
    // response will be handled in effect
    return result;
  };

  return { loginWithEmail, loginWithGoogle, logout };
}
