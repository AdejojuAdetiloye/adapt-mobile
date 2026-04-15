import "react-native-reanimated";
import "react-native-gesture-handler";

import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AppProviders } from "../src/providers/AppProviders";
import { useFonts } from "../src/theme/useFonts";
import { AppSplash } from "../src/ui/AppSplash";
import { DarkTheme, LightTheme, ThemeProvider, useSystemTheme } from "../src/theme/theme";

void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const { isReady: fontsReady } = useFonts();
  const systemTheme = useSystemTheme();
  /** Brief JS splash after fonts; matches `./assets/splash.png` in app.json. */
  const [appReady, setAppReady] = useState(false);
  const [nativeSplashAssetReady, setNativeSplashAssetReady] = useState(false);
  const nativeSplashFallback = useRef<ReturnType<typeof setTimeout> | null>(null);

  /** Hide the OS splash only after `./assets/splash.png` is ready in JS, so all layers show the same file. */
  useEffect(() => {
    nativeSplashFallback.current = setTimeout(() => setNativeSplashAssetReady(true), 3000);
    return () => {
      if (nativeSplashFallback.current) clearTimeout(nativeSplashFallback.current);
    };
  }, []);

  useEffect(() => {
    if (!nativeSplashAssetReady) return;
    if (nativeSplashFallback.current) {
      clearTimeout(nativeSplashFallback.current);
      nativeSplashFallback.current = null;
    }
    void SplashScreen.hideAsync().catch(() => {});
  }, [nativeSplashAssetReady]);

  useEffect(() => {
    if (!fontsReady) return;
    const id = setTimeout(() => setAppReady(true), 480);
    return () => clearTimeout(id);
  }, [fontsReady]);

  if (!appReady) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1 }}>
          <AppSplash
            onSplashAssetReady={() => setNativeSplashAssetReady(true)}
          />
        </View>
      </SafeAreaProvider>
    );
  }

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider theme={systemTheme === "dark" ? DarkTheme : LightTheme}>
          <AppProviders>
            <StatusBar style={systemTheme === "dark" ? "light" : "dark"} />
            <Stack
              screenOptions={{
                headerShown: false,
                animation: "fade",
              }}
            />
          </AppProviders>
        </ThemeProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
