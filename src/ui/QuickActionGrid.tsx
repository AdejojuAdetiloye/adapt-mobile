import { router } from "expo-router";
import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { MotiView } from "moti";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

import { useTheme, cardShadow } from "../theme/theme";

type Action = {
  title: string;
  subtitle: string;
  icon: keyof typeof Ionicons.glyphMap;
  to: string;
  gradDark: [string, string];
  gradLight: [string, string];
  iconColor: string;
};

const ACTIONS: Action[] = [
  {
    title: "Practice",
    subtitle: "Past questions",
    icon: "school",
    to: "/(tabs)/practice",
    gradDark: ["#1A2535", "#0F1620"],
    gradLight: ["#EBF5FF", "#DCEEFF"],
    iconColor: "#3B82F6",
  },
  {
    title: "AI Tutor",
    subtitle: "Get help fast",
    icon: "sparkles",
    to: "/(tabs)/ai-tutor",
    gradDark: ["#1E1530", "#120E20"],
    gradLight: ["#F3EEFF", "#EBE0FF"],
    iconColor: "#8B5CF6",
  },
  {
    title: "Resources",
    subtitle: "Browse subjects",
    icon: "library",
    to: "/(tabs)/resources",
    gradDark: ["#0F2118", "#0A1510"],
    gradLight: ["#E8F7EE", "#D8F0E3"],
    iconColor: "#22C55E",
  },
  {
    title: "Courses",
    subtitle: "Structured learning",
    icon: "albums",
    to: "/(tabs)/courses",
    gradDark: ["#201510", "#160E08"],
    gradLight: ["#FFF3E8", "#FFEAD4"],
    iconColor: "#F59E0B",
  },
];

export function QuickActionGrid() {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.grid}>
      {ACTIONS.map((a, idx) => (
        <MotiView
          key={a.title}
          from={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 200,
            damping: 22,
            delay: 60 + idx * 55,
          }}
          style={[styles.cardWrap, cardShadow(colors.shadow, isDark)]}
        >
          <Pressable
            onPress={() => router.push(a.to as any)}
            style={({ pressed }) => [
              styles.press,
              pressed && { transform: [{ scale: 0.97 }] },
            ]}
          >
            <LinearGradient
              colors={isDark ? a.gradDark : a.gradLight}
              style={StyleSheet.absoluteFill}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
            />
            <View
              style={[
                styles.iconWrap,
                { backgroundColor: `${a.iconColor}22` },
              ]}
            >
              <Ionicons name={a.icon} size={22} color={a.iconColor} />
            </View>
            <Text style={[styles.title, { color: colors.text }]}>
              {a.title}
            </Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              {a.subtitle}
            </Text>
          </Pressable>
        </MotiView>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  cardWrap: {
    width: "47.5%",
    borderRadius: 22,
    overflow: "hidden",
  },
  press: {
    padding: 16,
    gap: 8,
    minHeight: 116,
  },
  iconWrap: {
    width: 46,
    height: 46,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 2,
  },
  title: {
    fontSize: 14.5,
    fontWeight: "800",
    letterSpacing: -0.2,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: "500",
    lineHeight: 16,
  },
});
