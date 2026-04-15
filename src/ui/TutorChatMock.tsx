import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../theme/theme";

export function TutorChatMock() {
  const { colors, isDark } = useTheme();
  const cardBg = isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.92)";
  return (
    <View style={{ gap: 12 }}>
      <MotiView
        from={{ opacity: 0, translateY: 10 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 420 }}
        style={[styles.bubble, { backgroundColor: cardBg, borderColor: colors.border }]}
      >
        <View style={styles.row}>
          <Ionicons name="sparkles" size={16} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Ask a question</Text>
        </View>
        <Text style={[styles.meta, { color: colors.muted }]}>
          Example: “Explain how to solve simultaneous equations with substitution.”
        </Text>
      </MotiView>

      <MotiView
        from={{ opacity: 0, translateY: 10 }}
        animate={{ opacity: 1, translateY: 0 }}
        transition={{ type: "timing", duration: 420, delay: 90 }}
        style={[styles.bubble, { backgroundColor: cardBg, borderColor: colors.border }]}
      >
        <Text style={[styles.reply, { color: colors.text }]}>
          I can help. Share the exact question (or take a photo) and I’ll break it down step by step.
        </Text>
      </MotiView>
    </View>
  );
}

const styles = StyleSheet.create({
  bubble: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 12, gap: 8 },
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  title: { fontSize: 14.5, fontWeight: "900", letterSpacing: -0.1 },
  meta: { fontSize: 12.5, lineHeight: 16 },
  reply: { fontSize: 13.5, lineHeight: 19, fontWeight: "600" },
});

