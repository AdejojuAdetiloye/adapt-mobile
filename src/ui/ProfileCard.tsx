import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";

import { useTheme } from "../theme/theme";
import { useAuthStore } from "../state/auth/authStore";
import { PillButton } from "./buttons/PillButton";

export function ProfileCard() {
  const { colors, isDark } = useTheme();
  const user = useAuthStore((s) => s.user);
  const signOut = useAuthStore((s) => s.signOut);

  return (
    <MotiView
      from={{ opacity: 0, translateY: 10 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "timing", duration: 420 }}
      style={[
        styles.card,
        {
          backgroundColor: isDark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.92)",
          borderColor: colors.border,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={[styles.avatar, { backgroundColor: `${colors.primary}${isDark ? "1E" : "18"}` }]}>
          <Ionicons name="person" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, { color: colors.text }]}>{user?.name || "Student"}</Text>
          <Text style={[styles.email, { color: colors.muted }]}>{user?.email || "Not signed in"}</Text>
        </View>
      </View>

      <PillButton title="Sign out" icon="log-out" variant="ghost" onPress={signOut} />
    </MotiView>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 22, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 14 },
  header: { flexDirection: "row", alignItems: "center", gap: 12 },
  avatar: { width: 44, height: 44, borderRadius: 16, alignItems: "center", justifyContent: "center" },
  name: { fontSize: 16, fontWeight: "900", letterSpacing: -0.2 },
  email: { fontSize: 12.5, fontWeight: "600" },
});

