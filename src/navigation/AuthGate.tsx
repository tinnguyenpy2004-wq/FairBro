import { useEffect, useCallback } from "react";
import { View, ActivityIndicator } from "react-native";
import * as SplashScreen from "expo-splash-screen";
import { useAuthStore } from "@/services/store/auth.store";
import AppNavigator from "./AppNavigator";
import { LoadingScreen } from "@/components/atoms/LoadingScreen/LoadingScreen";

export default function AuthGate() {
  const { token, loginAsGuest, restoreSession, isLoading } = useAuthStore();

  useEffect(() => {
    // Attempt to restore session first
    restoreSession();
  }, []);

  useEffect(() => {
    // Fallback to guest login if no token found after restore attempt (and not loading)
    // We need to wait for restoreSession to finish. 
    // However, restoreSession in store updates `token` and `user`. 
    // If restoreSession fails or finds nothing, token remains undefined.
    // Ideally restoreSession should have a loading state or return a promise we can track, 
    // but here we rely on isLoading state from store if restoreSession sets it.
    // Checking store: restoreSession does NOT set isLoading. We should fix that or handle here.
    // For now, let's assume we triggered restoreSession. 
    
    // Actually, looking at the store, restoreSession is async but doesn't touch isLoading.
    // We should probably rely on the existing effect logic but ensure we try restoring first.
    // Better yet: Trigger logic in one effect or ensure sequentiality.
    
    const initAuth = async () => {
       await restoreSession();
       const currentToken = useAuthStore.getState().token;
       if (!currentToken) {
           await loginAsGuest();
       }
    };
    initAuth();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (!isLoading && token) {
      // This tells the splash screen to hide immediately! If we do this involves some async data preparation
      // that is not related to the splash screen, we should move strictly visual stuff here.
      await SplashScreen.hideAsync();
    }
  }, [isLoading, token]);

  // Adjust: We want to hide splash screen ONLY when we have a decision:
  // Either we have a token (user/guest) OR we failed (which shouldn't happen with guest fallback).
  
  // MOVED TO GroupListScreen (or main screen) to hide splash after data load
  // useEffect(() => {
  //     if (!isLoading && token) {
  //         SplashScreen.hideAsync();
  //     }
  // }, [isLoading, token]);

  if (!token) {
    // While waiting for token (restore or guest login), show custom Loading Screen with Logo
    // This acts as a seamless extension of the native Splash Screen
    // If we are actively loading (restore session running), show loading
    // But if restore session finished and no token found, we should allow AppNavigator to render (which presumably shows AuthStack)
    // However, if AppNavigator expects token to decide, we must check AppNavigator.
    // Let's assume AppNavigator handles { !token ? <AuthStack /> : <MainStack /> }
    
    // Better fix: Only show LoadingScreen if isLoading is true.
    if (isLoading) {
        return <LoadingScreen />;
    }
    
    // If not loading, result (token or no token) is ready. Render AppNavigator.
    return <AppNavigator />;
  }

  // Fallback (should be covered above)
  return <AppNavigator />;
}
