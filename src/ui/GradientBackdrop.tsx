import React from "react";
import { StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme } from "../theme/theme";

/**
 * Subtle ambient gradient — sits behind every content layer.
 * Very low opacity so it enhances depth without competing with content.
 */
export function GradientBackdrop() {
  const { colors, isDark } = useTheme();

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* Base fill */}
      <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.bg }]} />

      {/* Top accent glow */}
      <LinearGradient
        colors={
          isDark
            ? ["rgba(139,92,246,0.18)", "transparent"]
            : ["rgba(124,58,237,0.07)", "transparent"]
        }
        style={[styles.gradTop]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        pointerEvents="none"
      />

      {/* Bottom accent glow */}
      <LinearGradient
        colors={
          isDark
            ? ["transparent", "rgba(247,201,72,0.10)"]
            : ["transparent", "rgba(245,158,11,0.06)"]
        }
        style={[styles.gradBottom]}
        start={{ x: 1, y: 0 }}
        end={{ x: 0, y: 1 }}
        pointerEvents="none"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  gradTop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 340,
  },
  gradBottom: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 260,
  },
});
