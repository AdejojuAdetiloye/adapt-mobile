import React from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { DarkTheme } from "../theme/theme";

type Props = {
  /** Fires once the bundled splash asset has decoded (or failed); used to dismiss the native splash in sync with this image. */
  onSplashAssetReady?: () => void;
};

export function AppSplash({ onSplashAssetReady }: Props) {
  const insets = useSafeAreaInsets();
  const { width: winW, height: winH } = useWindowDimensions();

  const minDim = Math.min(winW, winH);
  /** Never use 0×0 — Android can report 0 before the first real layout pass. */
  const side =
    minDim > 2 ? Math.min(minDim * 0.86, 420) : 300;

  return (
    <View
      style={[
        styles.wrap,
        {
          paddingTop: insets.top + 12,
          paddingBottom: insets.bottom + 12,
        },
      ]}
    >
      {/** Same asset as `expo.splash` / `expo-splash-screen` plugin in app.json (`./assets/splash.png`). */}
      <Image
        source={require("../../assets/splash.png")}
        style={{ width: side, height: side }}
        resizeMode="contain"
        accessibilityIgnoresInvertColors
        onLoadEnd={() => onSplashAssetReady?.()}
        onError={() => onSplashAssetReady?.()}
      />
      <ActivityIndicator
        color={DarkTheme.colors.primary}
        size="small"
        style={styles.spinner}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0B0B0F",
  },
  spinner: {
    marginTop: 28,
  },
});
