import React from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme, cardShadow } from "../theme/theme";
import { useAuthStore } from "../state/auth/authStore";

const BADGES = [
  { icon: "time" as const,    label: "Timed practice" },
  { icon: "sparkles" as const, label: "AI tutor" },
  { icon: "trophy" as const,   label: "Streaks" },
];

export function HeroCard() {
  const { colors, isDark } = useTheme();
  const user = useAuthStore((s) => s.user);
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <MotiView
      from={{ opacity: 0, translateY: 16 }}
      animate={{ opacity: 1, translateY: 0 }}
      transition={{ type: "spring", stiffness: 180, damping: 22 }}
      style={[styles.card, cardShadow(colors.shadow, isDark)]}
    >
      <LinearGradient
        colors={
          isDark
            ? ["#1C1A2E", "#161520"]
            : ["#FFFBF0", "#FFF8E1"]
        }
        style={StyleSheet.absoluteFill}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
      />

      {/* Accent orb */}
      <View
        style={[
          styles.orb,
          { backgroundColor: isDark ? "rgba(247,201,72,0.14)" : "rgba(245,158,11,0.18)" },
        ]}
      />

      <View style={styles.row}>
        <View style={{ flex: 1, gap: 6, zIndex: 1 }}>
          <Text style={[styles.kicker, { color: colors.muted }]}>
            Hey {firstName} 👋
          </Text>
          <Text style={[styles.headline, { color: colors.text }]}>
            Ready to{"\n"}
            <Text style={{ color: colors.primary }}>ace your exam</Text>?
          </Text>

          <View style={styles.badgeRow}>
            {BADGES.map((b) => (
              <View
                key={b.label}
                style={[
                  styles.badge,
                  {
                    backgroundColor: isDark
                      ? "rgba(247,201,72,0.12)"
                      : "rgba(245,158,11,0.12)",
                  },
                ]}
              >
                <Ionicons name={b.icon} size={12} color={colors.primary} />
                <Text style={[styles.badgeText, { color: colors.primary }]}>
                  {b.label}
                </Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.logoWrap}>
          <Image
            source={require("../../assets/logo.png")}
            style={styles.logo}
          />
        </View>
      </View>
    </MotiView>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 28,
    overflow: "hidden",
    padding: 20,
  },
  orb: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    right: -60,
    bottom: -60,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  kicker: {
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  headline: {
    fontSize: 24,
    fontWeight: "900",
    lineHeight: 30,
    letterSpacing: -0.5,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
  },
  logoWrap: {
    width: 72,
    height: 72,
    borderRadius: 20,
    overflow: "hidden",
  },
  logo: {
    width: 72,
    height: 72,
    resizeMode: "contain",
  },
});
