import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../../theme/theme";

export function PillButton({
  title,
  icon,
  onPress,
  variant = "primary",
}: {
  title: string;
  icon?: keyof typeof Ionicons.glyphMap;
  onPress?: () => void;
  variant?: "primary" | "ghost";
}) {
  const { colors, isDark } = useTheme();
  const bg =
    variant === "primary"
      ? colors.primary
      : isDark
        ? "rgba(255,255,255,0.06)"
        : "rgba(17,24,39,0.06)";
  const border = variant === "primary" ? "transparent" : colors.border;
  const textColor = variant === "primary" ? "#151515" : colors.text;

  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.btn, pressed && { opacity: 0.9 }]}>
      <View style={[styles.inner, { backgroundColor: bg, borderColor: border }]}>
        {icon ? <Ionicons name={icon} size={16} color={textColor} /> : null}
        <Text style={[styles.text, { color: textColor }]}>{title}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { width: "100%" },
  inner: {
    height: 48,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    paddingHorizontal: 14,
  },
  text: { fontSize: 14, fontWeight: "900", letterSpacing: -0.1 },
});

